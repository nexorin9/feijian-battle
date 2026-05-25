/**
 * 评分引擎单元测试
 */

import {
  calculateCompletenessScore,
  calculateTimelinessScore,
  calculateRuleScores,
  calculateScore,
  validateScoreResult,
} from './scoring-engine';
import {
  PreparationState,
  Rule,
  RuleCategory,
  RuleSeverity,
  PreparationItem,
} from '../shared/types';

describe('评分引擎', () => {
  const mockRules: Rule[] = [
    {
      id: 'fee-001',
      name: '分解收费检查',
      category: RuleCategory.FEE_AUDIT,
      department: '收费处',
      severity: RuleSeverity.HIGH,
      description: '检查分解收费',
      commonViolations: ['分解收费1'],
      preparationItems: [
        { id: 'fee-001-p1', name: '准备项1', description: 'desc1', required: true, suggestedTime: 10 },
        { id: 'fee-001-p2', name: '准备项2', description: 'desc2', required: true, suggestedTime: 15 },
      ],
      violationPenalty: '罚款',
    },
    {
      id: 'fee-002',
      name: '重复收费检查',
      category: RuleCategory.FEE_AUDIT,
      department: '收费处',
      severity: RuleSeverity.HIGH,
      description: '检查重复收费',
      commonViolations: ['重复收费1'],
      preparationItems: [
        { id: 'fee-002-p1', name: '准备项3', description: 'desc3', required: true, suggestedTime: 10 },
      ],
      violationPenalty: '罚款',
    },
  ];

  describe('calculateCompletenessScore', () => {
    it('应该计算完整度得分', () => {
      const preparations: PreparationState[] = [
        { itemId: 'fee-001-p1', ruleId: 'fee-001', completed: true },
        { itemId: 'fee-001-p2', ruleId: 'fee-001', completed: false },
        { itemId: 'fee-002-p1', ruleId: 'fee-002', completed: true },
      ];
      const allItems: PreparationItem[] = [
        { id: 'fee-001-p1', name: '准备项1', description: 'desc1', required: true, suggestedTime: 10 },
        { id: 'fee-001-p2', name: '准备项2', description: 'desc2', required: true, suggestedTime: 15 },
        { id: 'fee-002-p1', name: '准备项3', description: 'desc3', required: true, suggestedTime: 10 },
      ];
      const score = calculateCompletenessScore(preparations, allItems);
      expect(score).toBe(67); // 2/3 * 100 ≈ 67
    });

    it('当无准备项时应返回0', () => {
      const score = calculateCompletenessScore([], []);
      expect(score).toBe(0);
    });

    it('当全部完成时应返回100', () => {
      const preparations: PreparationState[] = [
        { itemId: 'p1', ruleId: 'r1', completed: true },
        { itemId: 'p2', ruleId: 'r1', completed: true },
      ];
      const allItems: PreparationItem[] = [
        { id: 'p1', name: 'item1', description: 'd1', required: true, suggestedTime: 5 },
        { id: 'p2', name: 'item2', description: 'd2', required: true, suggestedTime: 5 },
      ];
      const score = calculateCompletenessScore(preparations, allItems);
      expect(score).toBe(100);
    });
  });

  describe('calculateTimelinessScore', () => {
    it('未超时时应给高分', () => {
      // 30分钟限制，用了20分钟，提前了33%
      const score = calculateTimelinessScore(20, 30, false);
      expect(score).toBeGreaterThanOrEqual(80);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('刚好用完时间时应得80分', () => {
      const score = calculateTimelinessScore(30, 30, false);
      expect(score).toBe(80);
    });

    it('超时时应扣分', () => {
      // 30分钟限制，用了45分钟，超时50%
      const score = calculateTimelinessScore(45, 30, true);
      expect(score).toBeLessThan(50);
    });

    it('超时过多时应得低分', () => {
      // 30分钟限制，用了90分钟，超时200%
      const score = calculateTimelinessScore(90, 30, true);
      expect(score).toBeLessThanOrEqual(40);
    });
  });

  describe('calculateRuleScores', () => {
    it('应该计算每个规则的得分', () => {
      const preparations: PreparationState[] = [
        { itemId: 'fee-001-p1', ruleId: 'fee-001', completed: true },
        { itemId: 'fee-001-p2', ruleId: 'fee-001', completed: false },
        { itemId: 'fee-002-p1', ruleId: 'fee-002', completed: true },
      ];
      const ruleScores = calculateRuleScores(preparations, mockRules);

      expect(ruleScores).toHaveLength(2);
      expect(ruleScores[0].ruleId).toBe('fee-001');
      expect(ruleScores[0].completedItems).toBe(1);
      expect(ruleScores[0].totalItems).toBe(2);
      expect(ruleScores[0].score).toBe(50);

      expect(ruleScores[1].ruleId).toBe('fee-002');
      expect(ruleScores[1].completedItems).toBe(1);
      expect(ruleScores[1].totalItems).toBe(1);
      expect(ruleScores[1].score).toBe(100);
    });
  });

  describe('calculateScore', () => {
    it('应该计算完整评分结果', () => {
      const preparations: PreparationState[] = [
        { itemId: 'fee-001-p1', ruleId: 'fee-001', completed: true },
        { itemId: 'fee-001-p2', ruleId: 'fee-001', completed: false },
        { itemId: 'fee-002-p1', ruleId: 'fee-002', completed: false },
      ];

      const result = calculateScore(preparations, mockRules, 20, 30);

      expect(result.completenessScore).toBe(33); // 1/3
      expect(result.timelinessScore).toBeGreaterThanOrEqual(80);
      expect(result.completedCount).toBe(1);
      expect(result.totalCount).toBe(3);
      expect(result.missedItems).toHaveLength(2);
      expect(result.expired).toBe(false);
      expect(result.timeSpent).toBe(20);
      expect(result.timeLimit).toBe(30);
    });

    it('当超时时应标记expired为true', () => {
      const preparations: PreparationState[] = [
        { itemId: 'fee-001-p1', ruleId: 'fee-001', completed: true },
      ];

      const result = calculateScore(preparations, mockRules, 40, 30);

      expect(result.expired).toBe(true);
      expect(result.timelinessScore).toBeLessThan(50);
    });
  });

  describe('validateScoreResult', () => {
    it('应该验证有效的评分结果', () => {
      const result = calculateScore([], mockRules, 30, 30);
      const isValid = validateScoreResult(result);
      expect(isValid).toBe(true);
    });

    it('当完整度超过100时应返回false', () => {
      const result = calculateScore([], mockRules, 30, 30);
      result.completenessScore = 101;
      const isValid = validateScoreResult(result);
      expect(isValid).toBe(false);
    });

    it('当遗漏项数量不匹配时应返回false', () => {
      const result = calculateScore([], mockRules, 30, 30);
      result.missedItems.push({ id: 'extra', name: 'extra', description: 'extra', required: true, suggestedTime: 5 });
      const isValid = validateScoreResult(result);
      expect(isValid).toBe(false);
    });
  });
});