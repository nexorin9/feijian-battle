/**
 * 通知模块单元测试
 */

import {
  generateWechatMarkdownReport,
  generateDingTalkMarkdownReport,
  generateTextSummary,
  createReportNotificationPayload,
  validateWebhookUrl,
  parseCronExpression,
  validateNotificationConfig,
  sendWechatWorkNotification,
  sendDingTalkNotification,
  NotificationChannel,
  NotificationConfig,
} from './notification';
import { DeficiencyReport, DeficiencyItem, ScoreResult, RuleSeverity, PreparationItem } from '../shared/types';

describe('Notification Module', () => {
  // 创建测试用的报告数据
  const createMockReport = (): DeficiencyReport => {
    const scoreResult: ScoreResult = {
      scenarioId: 'test-scenario-1',
      completenessScore: 65,
      timelinessScore: 72,
      totalScore: 68,
      completedCount: 13,
      totalCount: 20,
      missedItems: [],
      ruleScores: [],
      timeSpent: 15,
      timeLimit: 20,
      expired: false,
    };

    const deficiencyItems: DeficiencyItem[] = [
      {
        ruleId: 'rule-1',
        ruleName: '医疗服务价格管理',
        missedItem: {
          id: 'item-1',
          name: '检查收费明细清单',
          description: '准备检查收费明细清单',
          required: true,
          suggestedTime: 5,
        },
        priority: 1,
        recommendedAction: '立即准备收费明细清单',
        severity: RuleSeverity.CRITICAL,
        reason: '未在规定时间内完成准备',
      },
      {
        ruleId: 'rule-2',
        ruleName: '药品库存管理',
        missedItem: {
          id: 'item-2',
          name: '药品出入库记录',
          description: '准备药品出入库记录',
          required: true,
          suggestedTime: 3,
        },
        priority: 2,
        recommendedAction: '尽快补充药品出入库记录',
        severity: RuleSeverity.HIGH,
        reason: '记录不完整',
      },
      {
        ruleId: 'rule-3',
        ruleName: '病历书写规范',
        missedItem: {
          id: 'item-3',
          name: '病历修改记录',
          description: '准备病历修改记录',
          required: false,
          suggestedTime: 2,
        },
        priority: 3,
        recommendedAction: '补充病历修改记录',
        severity: RuleSeverity.MEDIUM,
        reason: '缺少修改流程记录',
      },
    ];

    return {
      id: 'report-1',
      scenarioId: 'test-scenario-1',
      scoreResult,
      deficiencyItems,
      generatedAt: new Date(),
      overallRecommendation: '建议加强科室人员对飞检规则的学习，提前准备相关材料。',
    };
  };

  describe('generateWechatMarkdownReport', () => {
    it('should generate markdown report with all sections', () => {
      const report = createMockReport();
      const markdown = generateWechatMarkdownReport(report, '三级医院评审检查');

      expect(markdown).toContain('## 飞检备战不足报告');
      expect(markdown).toContain('**场景**: 三级医院评审检查');
      expect(markdown).toContain('综合得分');
      expect(markdown).toContain('65');
      expect(markdown).toContain('完整度');
      expect(markdown).toContain('时效性');
      expect(markdown).toContain('紧急事项');
      expect(markdown).toContain('重要事项');
      expect(markdown).toContain('改进建议');
    });

    it('should include urgent items with severity >= 3', () => {
      const report = createMockReport();
      const markdown = generateWechatMarkdownReport(report, '测试场景');

      expect(markdown).toContain('⚠️');
      expect(markdown).toContain('医疗服务价格管理');
      expect(markdown).toContain('检查收费明细清单');
    });

    it('should limit urgent items to 5 and show count for overflow', () => {
      const report = createMockReport();
      // Add more urgent items
      for (let i = 4; i <= 8; i++) {
        report.deficiencyItems.push({
          ruleId: `rule-${i}`,
          ruleName: `规则${i}`,
          missedItem: {
            id: `item-${i}`,
            name: `遗漏项${i}`,
            description: '测试',
            required: true,
            suggestedTime: 5,
          },
          priority: i,
          recommendedAction: '建议',
          severity: RuleSeverity.CRITICAL,
          reason: '测试',
        });
      }

      const markdown = generateWechatMarkdownReport(report, '测试场景');
      expect(markdown).toContain('...还有');
    });
  });

  describe('generateDingTalkMarkdownReport', () => {
    it('should generate dingtalk markdown format', () => {
      const report = createMockReport();
      const markdown = generateDingTalkMarkdownReport(report, '三级医院评审检查');

      expect(markdown).toContain('## 飞检备战不足报告');
      expect(markdown).toContain('**场景**: 三级医院评审检查');
      expect(markdown).toContain('综合评分');
      expect(markdown).toContain('72分');
    });

    it('should include urgent and important sections', () => {
      const report = createMockReport();
      const markdown = generateDingTalkMarkdownReport(report, '测试场景');

      expect(markdown).toContain('紧急事项');
      expect(markdown).toContain('重要事项');
      expect(markdown).toContain('改进建议');
    });
  });

  describe('generateTextSummary', () => {
    it('should generate plain text summary', () => {
      const report = createMockReport();
      const text = generateTextSummary(report, '测试场景');

      expect(text).toContain('[飞检备战] 测试场景');
      expect(text).toContain('综合得分: 68分');
      expect(text).toContain('完整度: 65分');
      expect(text).toContain('时效性: 72分');
    });

    it('should include urgent item count when present', () => {
      const report = createMockReport();
      const text = generateTextSummary(report, '测试场景');

      expect(text).toContain('⚠️ 紧急事项: 2项');  // CRITICAL + HIGH
    });
  });

  describe('createReportNotificationPayload', () => {
    it('should create notification payload with report data', () => {
      const report = createMockReport();
      const payload = createReportNotificationPayload(report, '测试场景', 'department-1', 'https://example.com/report');

      expect(payload.target).toBe('department-1');
      expect(payload.msgType).toBe('markdown');
      expect(payload.title).toContain('测试场景');
      expect(payload.report).toBeDefined();
      expect(payload.url).toBe('https://example.com/report');
    });

    it('should work without url', () => {
      const report = createMockReport();
      const payload = createReportNotificationPayload(report, '测试场景', 'department-1');

      expect(payload.url).toBeUndefined();
      expect(payload.target).toBe('department-1');
    });
  });

  describe('validateWebhookUrl', () => {
    it('should validate wechat work webhook url', () => {
      const validUrl = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx';
      expect(validateWebhookUrl(validUrl, NotificationChannel.WECHAT_WORK)).toBe(true);

      const invalidUrl = 'https://example.com/webhook';
      expect(validateWebhookUrl(invalidUrl, NotificationChannel.WECHAT_WORK)).toBe(false);
    });

    it('should validate dingtalk webhook url', () => {
      const validUrl = 'https://oapi.dingtalk.com/robot/send?access_token=xxx';
      expect(validateWebhookUrl(validUrl, NotificationChannel.DINGTALK)).toBe(true);

      const invalidUrl = 'https://example.com/webhook';
      expect(validateWebhookUrl(invalidUrl, NotificationChannel.DINGTALK)).toBe(false);
    });

    it('should return false for empty url', () => {
      expect(validateWebhookUrl('', NotificationChannel.WECHAT_WORK)).toBe(false);
      expect(validateWebhookUrl('', NotificationChannel.DINGTALK)).toBe(false);
    });
  });

  describe('parseCronExpression', () => {
    it('should parse standard cron expression', () => {
      const result = parseCronExpression('0 9 * * 1-5');

      expect(result).not.toBeNull();
      if (result) {
        expect(result.minute).toContain(0);
        expect(result.hour).toContain(9);
        expect(result.dayOfMonth).toContain(1);
        expect(result.month).toContain(1);
        expect(result.dayOfWeek).toEqual([1, 2, 3, 4, 5]);
      }
    });

    it('should parse cron with step', () => {
      const result = parseCronExpression('*/15 * * * *');

      expect(result).not.toBeNull();
      if (result) {
        expect(result.minute).toEqual([0, 15, 30, 45]);
      }
    });

    it('should parse cron with list', () => {
      const result = parseCronExpression('0 8,12,18 * * *');

      expect(result).not.toBeNull();
      if (result) {
        expect(result.hour).toContain(8);
        expect(result.hour).toContain(12);
        expect(result.hour).toContain(18);
      }
    });

    it('should return null for invalid cron', () => {
      expect(parseCronExpression('invalid')).toBeNull();
      expect(parseCronExpression('* * *')).toBeNull();
    });
  });

  describe('validateNotificationConfig', () => {
    it('should validate correct config', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx',
        defaultTarget: 'department-1',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should pass when not enabled', () => {
      const config: NotificationConfig = {
        enabled: false,
        defaultTarget: 'default',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(true);
    });

    it('should fail when no webhook configured', () => {
      const config: NotificationConfig = {
        enabled: true,
        defaultTarget: 'department-1',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('至少需要配置一个 Webhook URL（企业微信或钉钉）');
    });

    it('should fail with invalid wechat url', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://invalid.com/webhook',
        defaultTarget: 'department-1',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('企业微信 Webhook URL 格式不正确');
    });

    it('should fail with invalid dingtalk url', () => {
      const config: NotificationConfig = {
        enabled: true,
        dingtalkWebhookUrl: 'https://invalid.com/webhook',
        defaultTarget: 'department-1',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('钉钉 Webhook URL 格式不正确');
    });

    it('should fail when default target is empty', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx',
        defaultTarget: '',
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('默认推送目标不能为空');
    });

    it('should validate schedule config', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx',
        defaultTarget: 'department-1',
        schedule: {
          enabled: true,
          cron: '0 9 * * 1-5',
          reminderMinutes: 30,
          targetDepartments: ['department-1', 'department-2'],
        },
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(true);
    });

    it('should fail with invalid cron in schedule', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx',
        defaultTarget: 'department-1',
        schedule: {
          enabled: true,
          cron: 'invalid',
          reminderMinutes: 30,
          targetDepartments: ['department-1'],
        },
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('定时推送 Cron 表达式格式不正确');
    });

    it('should fail when schedule departments empty', () => {
      const config: NotificationConfig = {
        enabled: true,
        wechatWebhookUrl: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx',
        defaultTarget: 'department-1',
        schedule: {
          enabled: true,
          cron: '0 9 * * 1-5',
          reminderMinutes: 30,
          targetDepartments: [],
        },
      };

      const result = validateNotificationConfig(config);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('定时推送目标科室不能为空');
    });
  });

  describe('sendWechatWorkNotification', () => {
    it('should handle invalid webhook URL gracefully', async () => {
      const result = await sendWechatWorkNotification('invalid-url', {
        target: 'department-1',
        msgType: 'text',
        title: 'Test',
        content: 'Test content',
      });

      expect(result.success).toBe(false);
      expect(result.message).toContain('失败');
    });
  });

  describe('sendDingTalkNotification', () => {
    it('should handle invalid webhook URL gracefully', async () => {
      const result = await sendDingTalkNotification('invalid-url', {
        target: 'department-1',
        msgType: 'text',
        title: 'Test',
        content: 'Test content',
      });

      expect(result.success).toBe(false);
      expect(result.message).toContain('失败');
    });
  });
});