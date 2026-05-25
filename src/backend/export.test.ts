/**
 * 导出功能单元测试
 */

import {
  generatePrintableHTML,
  generateTextReport,
  validateReportData,
} from './export';
import { DeficiencyReport, ScoreResult } from '../shared/types';
import { Difficulty, RuleCategory, RuleSeverity } from '../shared/types';

describe('export 模块', () => {
  // 测试数据准备
  const mockScoreResult: ScoreResult = {
    scenarioId: 'test-scenario-1',
    totalScore: 65,
    completenessScore: 60,
    timelinessScore: 70,
    completedCount: 6,
    totalCount: 10,
    missedItems: [],
    ruleScores: [
      {
        ruleId: 'rule-1',
        ruleName: '测试规则1',
        score: 70,
        completedItems: 7,
        totalItems: 10,
      },
    ],
    timeSpent: 8,
    timeLimit: 10,
    expired: false,
  };

  const mockDeficiencyReport: DeficiencyReport = {
    id: 'report-1',
    scenarioId: 'test-scenario-1',
    scoreResult: mockScoreResult,
    deficiencyItems: [
      {
        ruleId: 'rule-1',
        ruleName: '药品费用审核',
        missedItem: {
          id: 'item-1',
          name: '药品出入库记录',
          description: '检查药品出入库记录是否完整',
          required: true,
          suggestedTime: 5,
        },
        priority: 1,
        recommendedAction: '立即补充药品出入库记录',
        severity: RuleSeverity.HIGH,
        reason: '该记录为必做项，且是飞检重点检查内容',
      },
      {
        ruleId: 'rule-2',
        ruleName: '诊疗项目收费',
        missedItem: {
          id: 'item-2',
          name: '医嘱与收费对照',
          description: '核对医嘱与收费项目是否一致',
          required: true,
          suggestedTime: 10,
        },
        priority: 2,
        recommendedAction: '安排专人核对医嘱与收费明细',
        severity: RuleSeverity.MEDIUM,
        reason: '发现部分诊疗项目存在收费不规范情况',
      },
    ],
    generatedAt: new Date(),
    overallRecommendation:
      '建议立即补充药品相关记录，加强科室内部培训，确保所有必做项在飞检前完成准备。',
  };

  describe('generatePrintableHTML', () => {
    it('应生成包含完整内容的 HTML 报告', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(html).toContain('飞检备战演练报告');
      expect(html).toContain('测试场景');
      expect(html).toContain('药品费用审核');
      expect(html).toContain('药品出入库记录');
      expect(html).toContain('65'); // 综合得分
      expect(html).toContain('总体改进建议');
    });

    it('应正确显示优先级标签', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(html).toContain('紧急');
      expect(html).toContain('重要');
    });

    it('应正确显示超时/完成状态', () => {
      const expiredHtml = generatePrintableHTML(
        { ...mockDeficiencyReport },
        { ...mockScoreResult, expired: true },
        '测试场景'
      );
      expect(expiredHtml).toContain('已超时');

      const completedHtml = generatePrintableHTML(
        mockDeficiencyReport,
        mockScoreResult,
        '测试场景'
      );
      expect(completedHtml).toContain('已完成');
    });

    it('应生成有效的 HTML 结构', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('<html>');
      expect(html).toContain('</html>');
      expect(html).toContain('<head>');
      expect(html).toContain('<body>');
    });

    it('应包含样式定义', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(html).toContain('<style>');
      expect(html).toContain('</style>');
      expect(html).toContain('table');
      expect(html).toContain('th, td');
    });
  });

  describe('generateTextReport', () => {
    it('应生成包含完整内容的文本报告', () => {
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(text).toContain('飞检备战演练报告');
      expect(text).toContain('测试场景');
      expect(text).toContain('药品费用审核');
      expect(text).toContain('65'); // 综合得分
      expect(text).toContain('总体改进建议');
    });

    it('应包含评分汇总信息', () => {
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(text).toContain('综合得分：65 分');
      expect(text).toContain('完整度：60 分');
      expect(text).toContain('时效性：70 分');
      expect(text).toContain('6/10 项');
    });

    it('应包含优先级标注', () => {
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(text).toContain('🔴 紧急');
      expect(text).toContain('🟡 重要');
    });

    it('应正确显示超时/完成状态', () => {
      const expiredText = generateTextReport(
        mockDeficiencyReport,
        { ...mockScoreResult, expired: true },
        '测试场景'
      );
      expect(expiredText).toContain('已超时');

      const completedText = generateTextReport(
        mockDeficiencyReport,
        mockScoreResult,
        '测试场景'
      );
      expect(completedText).toContain('已完成');
    });

    it('应包含边框装饰', () => {
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(text).toContain('═'.repeat(60));
      expect(text).toContain('─'.repeat(60));
    });

    it('应生成多行明细项', () => {
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');
      expect(text).toContain('1. 药品费用审核 - 药品出入库记录');
      expect(text).toContain('建议行动：立即补充药品出入库记录');
      expect(text).toContain('遗漏原因：该记录为必做项');
    });
  });

  describe('validateReportData', () => {
    it('应对有效数据返回 true', () => {
      expect(validateReportData(mockDeficiencyReport, mockScoreResult)).toBe(true);
    });

    it('应对 null/undefined 报告返回 false', () => {
      expect(validateReportData(null as any, mockScoreResult)).toBe(false);
      expect(validateReportData(undefined as any, mockScoreResult)).toBe(false);
    });

    it('应对 null/undefined 评分返回 false', () => {
      expect(validateReportData(mockDeficiencyReport, null as any)).toBe(false);
      expect(validateReportData(mockDeficiencyReport, undefined as any)).toBe(false);
    });

    it('应对缺失必填字段的报告返回 false', () => {
      const invalidReport = { ...mockDeficiencyReport, scenarioId: '' };
      expect(validateReportData(invalidReport as any, mockScoreResult)).toBe(false);
    });

    it('应对无效的评分返回 false', () => {
      const invalidScore = { ...mockScoreResult, totalScore: -10 };
      expect(validateReportData(mockDeficiencyReport, invalidScore as any)).toBe(false);

      const invalidScore2 = { ...mockScoreResult, totalScore: 150 };
      expect(validateReportData(mockDeficiencyReport, invalidScore2 as any)).toBe(false);
    });

    it('应对边界值（0和100）返回 true', () => {
      const minScore = { ...mockScoreResult, totalScore: 0 };
      expect(validateReportData(mockDeficiencyReport, minScore)).toBe(true);

      const maxScore = { ...mockScoreResult, totalScore: 100 };
      expect(validateReportData(mockDeficiencyReport, maxScore)).toBe(true);
    });
  });

  describe('报告内容完整性', () => {
    it('应包含所有遗漏项的详细信息', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');

      // 检查所有遗漏项
      mockDeficiencyReport.deficiencyItems.forEach((item) => {
        expect(html).toContain(item.ruleName);
        expect(html).toContain(item.missedItem.name);
        expect(html).toContain(item.recommendedAction);
        expect(text).toContain(item.ruleName);
        expect(text).toContain(item.missedItem.name);
      });
    });

    it('HTML 和文本报告应包含相同的核心数据', () => {
      const html = generatePrintableHTML(mockDeficiencyReport, mockScoreResult, '测试场景');
      const text = generateTextReport(mockDeficiencyReport, mockScoreResult, '测试场景');

      // 核心数据应同时存在
      expect(html).toContain('65');
      expect(text).toContain('65');
      expect(html).toContain('药品费用审核');
      expect(text).toContain('药品费用审核');
    });
  });
});