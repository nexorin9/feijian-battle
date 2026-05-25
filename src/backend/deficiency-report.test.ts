/**
 * 备战不足清单生成器单元测试
 */

import {
  generateDeficiencyReport,
  formatDeficiencyReport,
  validateDeficiencyReport,
} from './deficiency-report';
import {
  Rule,
  RuleCategory,
  RuleSeverity,
  PreparationItem,
  InspectionScenario,
  Difficulty,
  ScoreResult,
} from '../shared/types';

// 创建测试用的规则
function createTestRule(
  id: string,
  name: string,
  severity: RuleSeverity,
  items: PreparationItem[]
): Rule {
  return {
    id,
    name,
    category: RuleCategory.FEE_AUDIT,
    department: '测试科室',
    preparationItems: items,
    violationPenalty: '批评教育',
    severity,
    description: '测试规则',
    commonViolations: [],
  };
}

// 创建测试用的准备项
function createTestItem(id: string, name: string, required: boolean, suggestedTime: number): PreparationItem {
  return {
    id,
    name,
    description: `测试准备项${name}`,
    required,
    suggestedTime,
  };
}

// 创建测试场景
function createTestScenario(rules: Rule[], timeLimit: number): InspectionScenario {
  return {
    id: 'SCENARIO-001',
    name: '测试场景',
    description: '用于单元测试的场景',
    difficulty: Difficulty.MEDIUM,
    rules,
    timeLimit,
    applicableDepartments: ['测试科室'],
    createdAt: new Date(),
  };
}

// 创建测试用评分结果
function createTestScoreResult(
  missedItems: PreparationItem[],
  completedCount: number,
  totalCount: number,
  timeSpent: number,
  timeLimit: number
): ScoreResult {
  return {
    scenarioId: 'SCENARIO-001',
    completenessScore: Math.round((completedCount / totalCount) * 100),
    timelinessScore: timeSpent > timeLimit ? 40 : 90,
    totalScore: 75,
    completedCount,
    totalCount,
    missedItems,
    ruleScores: [],
    timeSpent,
    timeLimit,
    expired: timeSpent > timeLimit,
  };
}

describe('generateDeficiencyReport', () => {
  test('应该生成空的不足项列表当所有准备项都已完成', () => {
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则1', RuleSeverity.HIGH, [
        createTestItem('ITEM-001', '准备项1', true, 10),
        createTestItem('ITEM-002', '准备项2', false, 5),
      ]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([], 2, 2, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.deficiencyItems.length).toBe(0);
    expect(report.scoreResult.completenessScore).toBe(100);
  });

  test('应该正确生成不足项列表', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const item2 = createTestItem('ITEM-002', '准备项2', false, 5);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则1', RuleSeverity.HIGH, [item1, item2]),
    ];
    const scenario = createTestScenario(rules, 30);
    // 遗漏item1，完成item2
    const scoreResult = createTestScoreResult([item1], 1, 2, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.deficiencyItems.length).toBe(1);
    expect(report.deficiencyItems[0].missedItem.id).toBe('ITEM-001');
    expect(report.deficiencyItems[0].ruleName).toBe('测试规则1');
  });

  test('应该按优先级排序（严重程度高的在前）', () => {
    const criticalItem = createTestItem('ITEM-CRITICAL', '严重项', true, 10);
    const highItem = createTestItem('ITEM-HIGH', '高风险项', true, 5);
    const lowItem = createTestItem('ITEM-LOW', '低风险项', false, 5);

    const rules: Rule[] = [
      createTestRule('RULE-CRITICAL', '严重规则', RuleSeverity.CRITICAL, [criticalItem]),
      createTestRule('RULE-LOW', '低风险规则', RuleSeverity.LOW, [lowItem]),
      createTestRule('RULE-HIGH', '高风险规则', RuleSeverity.HIGH, [highItem]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([criticalItem, highItem, lowItem], 0, 3, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.deficiencyItems.length).toBe(3);
    // CRITICAL应该排第一
    expect(report.deficiencyItems[0].severity).toBe(RuleSeverity.CRITICAL);
    expect(report.deficiencyItems[0].priority).toBe(1);
    // HIGH应该排第二
    expect(report.deficiencyItems[1].severity).toBe(RuleSeverity.HIGH);
    expect(report.deficiencyItems[1].priority).toBe(2);
    // LOW应该排第三
    expect(report.deficiencyItems[2].severity).toBe(RuleSeverity.LOW);
    expect(report.deficiencyItems[2].priority).toBe(3);
  });

  test('应该为必做项分配更高优先级', () => {
    const requiredItem = createTestItem('ITEM-REQUIRED', '必做项', true, 10);
    const optionalItem = createTestItem('ITEM-OPTIONAL', '可选项', false, 5);

    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.MEDIUM, [requiredItem, optionalItem]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([requiredItem, optionalItem], 0, 2, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    // 必做项优先级应该更高（数字更小）
    const requiredDeficiency = report.deficiencyItems.find(i => i.missedItem.id === 'ITEM-REQUIRED');
    const optionalDeficiency = report.deficiencyItems.find(i => i.missedItem.id === 'ITEM-OPTIONAL');
    expect(requiredDeficiency!.priority).toBeLessThan(optionalDeficiency!.priority);
  });

  test('应该正确计算总分', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const item2 = createTestItem('ITEM-002', '准备项2', true, 10);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则1', RuleSeverity.HIGH, [item1]),
      createTestRule('RULE-002', '测试规则2', RuleSeverity.MEDIUM, [item2]),
    ];
    const scenario = createTestScenario(rules, 30);
    // 只完成1个，共2个
    const scoreResult = createTestScoreResult([item2], 1, 2, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.scoreResult.completenessScore).toBe(50);
    expect(report.deficiencyItems.length).toBe(1);
  });

  test('应该包含总体改进建议', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const item2 = createTestItem('ITEM-002', '准备项2', true, 40); // 长时长
    const rules: Rule[] = [
      createTestRule('RULE-CRITICAL', '严重规则', RuleSeverity.CRITICAL, [item1]),
      createTestRule('RULE-HIGH', '高风险规则', RuleSeverity.HIGH, [item2]),
    ];
    const scenario = createTestScenario(rules, 30);
    // 完整度低且超时
    const scoreResult = createTestScoreResult([item1, item2], 0, 2, 40, 20);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.overallRecommendation.length).toBeGreaterThan(0);
    // 超时时应该提到超时建议
    expect(report.overallRecommendation).toContain('超时');
  });

  test('应该生成有效的报告ID', () => {
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.LOW, [
        createTestItem('ITEM-001', '准备项', true, 5),
      ]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([], 1, 1, 10, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(report.id).toMatch(/^DEF-\d+-[a-z0-9]+$/);
    expect(report.scenarioId).toBe('SCENARIO-001');
  });
});

describe('formatDeficiencyReport', () => {
  test('应该正确格式化报告输出', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.HIGH, [item1]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([item1], 0, 1, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);
    const formatted = formatDeficiencyReport(report);

    expect(formatted).toContain('备战不足清单报告');
    expect(formatted).toContain('评分摘要');
    expect(formatted).toContain('完整度得分');
    expect(formatted).toContain('不足项清单');
    expect(formatted).toContain('测试规则');
    expect(formatted).toContain('准备项1');
  });

  test('应该正确处理无不足项的情况', () => {
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.LOW, [
        createTestItem('ITEM-001', '准备项', true, 5),
      ]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([], 1, 1, 10, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);
    const formatted = formatDeficiencyReport(report);

    expect(formatted).toContain('恭喜！所有准备项均已准备充分');
  });

  test('应该包含总体改进建议', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.HIGH, [item1]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([item1], 0, 1, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);
    const formatted = formatDeficiencyReport(report);

    expect(formatted).toContain('总体改进建议');
    expect(formatted).toContain('建议');
  });
});

describe('validateDeficiencyReport', () => {
  test('应该验证有效的报告', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.HIGH, [item1]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([item1], 0, 1, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(validateDeficiencyReport(report)).toBe(true);
  });

  test('应该验证没有不足项的报告为有效', () => {
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.LOW, [
        createTestItem('ITEM-001', '准备项', true, 5),
      ]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([], 1, 1, 10, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);

    expect(validateDeficiencyReport(report)).toBe(true);
  });

  test('应该拒绝无效的报告（ID为空）', () => {
    const item1 = createTestItem('ITEM-001', '准备项1', true, 10);
    const rules: Rule[] = [
      createTestRule('RULE-001', '测试规则', RuleSeverity.HIGH, [item1]),
    ];
    const scenario = createTestScenario(rules, 30);
    const scoreResult = createTestScoreResult([item1], 0, 1, 20, 30);

    const report = generateDeficiencyReport(scoreResult, scenario);
    report.id = ''; // 空ID

    expect(validateDeficiencyReport(report)).toBe(false);
  });
});