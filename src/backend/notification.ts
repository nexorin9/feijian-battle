/**
 * 企业微信/钉钉推送通知模块
 * 实现将备战不足报告推送到企业微信或钉钉
 */

import { DeficiencyReport } from '../shared/types';

/** 通知载体类型 */
export enum NotificationChannel {
  WECHAT_WORK = 'wechat_work',
  DINGTALK = 'dingtalk',
}

/** 通知有效载荷 */
export interface NotificationPayload {
  /** 推送目标（用户ID/部门ID/群ID） */
  target: string;
  /** 消息类型 */
  msgType: 'text' | 'markdown' | 'news';
  /** 标题 */
  title: string;
  /** 内容 */
  content: string;
  /** 报告数据（可选，用于生成详情） */
  report?: DeficiencyReport;
  /** 跳转到URL（可选） */
  url?: string;
}

/** 企业微信 Webhook 响应 */
interface WechatWorkResponse {
  errcode: number;
  errmsg: string;
}

/** 钉钉 Webhook 响应 */
interface DingTalkResponse {
  errcode: number;
  errmsg: string;
}

/** 定时推送配置 */
export interface ScheduleConfig {
  /** 是否启用定时推送 */
  enabled: boolean;
  /** Cron 表达式（本地时区） */
  cron: string;
  /** 演练前提醒分钟数 */
  reminderMinutes: number;
  /** 推送目标科室 */
  targetDepartments: string[];
}

/** 通知服务配置 */
export interface NotificationConfig {
  /** 是否启用通知 */
  enabled: boolean;
  /** 企业微信 Webhook URL */
  wechatWebhookUrl?: string;
  /** 钉钉 Webhook URL */
  dingtalkWebhookUrl?: string;
  /** 默认推送目标 */
  defaultTarget: string;
  /** 定时推送配置 */
  schedule?: ScheduleConfig;
}

/**
 * 生成企业微信 Markdown 格式的报告消息
 */
export function generateWechatMarkdownReport(report: DeficiencyReport, scenarioName: string): string {
  const { scoreResult, deficiencyItems, overallRecommendation } = report;

  // 计算优先级统计
  const urgentCount = deficiencyItems.filter(d => d.severity >= 3).length;
  const importantCount = deficiencyItems.filter(d => d.severity === 2).length;
  const normalCount = deficiencyItems.filter(d => d.severity === 1).length;

  let markdown = `## 飞检备战不足报告\n\n`;
  markdown += `**场景**: ${scenarioName}\n\n`;
  markdown += `### 综合评分\n\n`;
  markdown += `| 维度 | 得分 |\n`;
  markdown += `| --- | --- |\n`;
  markdown += `| 综合得分 | **${scoreResult.totalScore}分** |\n`;
  markdown += `| 完整度 | ${scoreResult.completenessScore}分 |\n`;
  markdown += `| 时效性 | ${scoreResult.timelinessScore}分 |\n\n`;

  if (urgentCount > 0) {
    markdown += `### 紧急事项 (${urgentCount}项)\n\n`;
    const urgentItems = deficiencyItems.filter(d => d.severity >= 3).slice(0, 5);
    urgentItems.forEach(item => {
      markdown += `- ⚠️ **${item.ruleName}** - ${item.missedItem.name}\n`;
    });
    if (urgentCount > 5) {
      markdown += `- ...还有 ${urgentCount - 5} 项\n`;
    }
    markdown += `\n`;
  }

  if (importantCount > 0) {
    markdown += `### 重要事项 (${importantCount}项)\n\n`;
    const importantItems = deficiencyItems.filter(d => d.severity === 2).slice(0, 3);
    importantItems.forEach(item => {
      markdown += `- 🔶 **${item.ruleName}** - ${item.missedItem.name}\n`;
    });
    if (importantCount > 3) {
      markdown += `- ...还有 ${importantCount - 3} 项\n`;
    }
    markdown += `\n`;
  }

  if (overallRecommendation) {
    markdown += `### 改进建议\n\n`;
    markdown += `${overallRecommendation}\n`;
  }

  return markdown;
}

/**
 * 生成钉钉 Markdown 格式的报告消息
 */
export function generateDingTalkMarkdownReport(report: DeficiencyReport, scenarioName: string): string {
  const { scoreResult, deficiencyItems, overallRecommendation } = report;

  const urgentCount = deficiencyItems.filter(d => d.severity >= 3).length;
  const importantCount = deficiencyItems.filter(d => d.severity === 2).length;

  let markdown = `## 飞检备战不足报告\n\n`;
  markdown += `**场景**: ${scenarioName}\n\n`;
  markdown += `### 综合评分: **${scoreResult.totalScore}分**\n\n`;
  markdown += `- 完整度: ${scoreResult.completenessScore}分\n`;
  markdown += `- 时效性: ${scoreResult.timelinessScore}分\n\n`;

  if (urgentCount > 0) {
    markdown += `### 紧急事项 (${urgentCount}项)\n\n`;
    const urgentItems = deficiencyItems.filter(d => d.severity >= 3).slice(0, 5);
    urgentItems.forEach(item => {
      markdown += `- **${item.ruleName}**: ${item.missedItem.name}\n`;
    });
    if (urgentCount > 5) {
      markdown += `- 还有 ${urgentCount - 5} 项...\n`;
    }
    markdown += `\n`;
  }

  if (importantCount > 0) {
    markdown += `### 重要事项 (${importantCount}项)\n\n`;
    const importantItems = deficiencyItems.filter(d => d.severity === 2).slice(0, 3);
    importantItems.forEach(item => {
      markdown += `- **${item.ruleName}**: ${item.missedItem.name}\n`;
    });
    if (importantCount > 3) {
      markdown += `- 还有 ${importantCount - 3} 项...\n`;
    }
    markdown += `\n`;
  }

  if (overallRecommendation) {
    markdown += `### 改进建议\n\n`;
    markdown += `${overallRecommendation}\n`;
  }

  return markdown;
}

/**
 * 生成文本格式的简报
 */
export function generateTextSummary(report: DeficiencyReport, scenarioName: string): string {
  const { scoreResult, deficiencyItems } = report;
  const urgentCount = deficiencyItems.filter(d => d.severity >= 3).length;

  let text = `[飞检备战] ${scenarioName}\n`;
  text += `═══════════════════════════\n`;
  text += `综合得分: ${scoreResult.totalScore}分\n`;
  text += `完整度: ${scoreResult.completenessScore}分 | 时效性: ${scoreResult.timelinessScore}分\n`;

  if (urgentCount > 0) {
    text += `\n⚠️ 紧急事项: ${urgentCount}项\n`;
    const urgentItems = deficiencyItems.filter(d => d.severity >= 3).slice(0, 3);
    urgentItems.forEach(item => {
      text += `  · ${item.ruleName} - ${item.missedItem.name}\n`;
    });
  }

  return text;
}

/**
 * 推送到企业微信
 */
export async function sendWechatWorkNotification(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<{ success: boolean; message: string }> {
  try {
    const content = payload.msgType === 'markdown'
      ? generateWechatMarkdownReport(payload.report!, payload.title.replace('飞检备战不足报告 - ', ''))
      : payload.content;

    const requestBody = {
      msgtype: payload.msgType,
      [payload.msgType]: {
        content,
      },
    };

    if (payload.url) {
      // news 类型需要特殊处理
      if (payload.msgType === 'news') {
        Object.assign(requestBody, {
          msgtype: 'news',
          news: {
            articles: [
              {
                title: payload.title,
                description: payload.content,
                url: payload.url,
                picurl: '',
              },
            ],
          },
        });
      }
    }

    // 使用 fetch 发送请求
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const result = (await response.json()) as WechatWorkResponse;

    if (result.errcode === 0) {
      return { success: true, message: '企业微信通知发送成功' };
    } else {
      return { success: false, message: `企业微信返回错误: ${result.errmsg}` };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, message: `企业微信通知发送失败: ${errorMessage}` };
  }
}

/**
 * 推送到钉钉
 */
export async function sendDingTalkNotification(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<{ success: boolean; message: string }> {
  try {
    const content = payload.msgType === 'markdown'
      ? generateDingTalkMarkdownReport(payload.report!, payload.title.replace('飞检备战不足报告 - ', ''))
      : payload.content;

    const requestBody = {
      msgtype: payload.msgType,
      [payload.msgType]: {
        title: payload.title,
        text: content,
      },
    };

    if (payload.url) {
      if (payload.msgType === 'news') {
        Object.assign(requestBody, {
          msgtype: 'link',
          link: {
            title: payload.title,
            text: payload.content,
            messageUrl: payload.url,
          },
        });
      }
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const result = (await response.json()) as DingTalkResponse;

    if (result.errcode === 0) {
      return { success: true, message: '钉钉通知发送成功' };
    } else {
      return { success: false, message: `钉钉返回错误: ${result.errmsg}` };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, message: `钉钉通知发送失败: ${errorMessage}` };
  }
}

/**
 * 创建备战不足报告的推送载荷
 */
export function createReportNotificationPayload(
  report: DeficiencyReport,
  scenarioName: string,
  target: string,
  url?: string
): NotificationPayload {
  return {
    target,
    msgType: 'markdown',
    title: `飞检备战不足报告 - ${scenarioName}`,
    content: '查看详细备战不足清单',
    report,
    url,
  };
}

/**
 * 验证 Webhook URL 格式
 */
export function validateWebhookUrl(url: string, channel: NotificationChannel): boolean {
  if (!url) return false;

  if (channel === NotificationChannel.WECHAT_WORK) {
    return url.includes('qyapi.weixin.qq.com');
  } else if (channel === NotificationChannel.DINGTALK) {
    return url.includes('oapi.dingtalk.com') || url.includes('钉钉');
  }

  return false;
}

/**
 * 发送定时提醒通知
 */
export async function sendScheduledReminder(
  config: NotificationConfig,
  department: string,
  scenarioName: string
): Promise<{ success: boolean; message: string }> {
  const message = `【飞检备战提醒】科室 ${department}，您有一场飞检演练即将开始（场景: ${scenarioName}），请做好准备。`;

  const payload: NotificationPayload = {
    target: department,
    msgType: 'text',
    title: '飞检备战提醒',
    content: message,
  };

  if (config.wechatWebhookUrl) {
    return sendWechatWorkNotification(config.wechatWebhookUrl, payload);
  } else if (config.dingtalkWebhookUrl) {
    return sendDingTalkNotification(config.dingtalkWebhookUrl, payload);
  }

  return { success: false, message: '未配置任何 Webhook URL' };
}

/**
 * 解析 Cron 表达式（简化版，仅支持标准 5 字段格式）
 */
export function parseCronExpression(cron: string): {
  minute: number[];
  hour: number[];
  dayOfMonth: number[];
  month: number[];
  dayOfWeek: number[];
} | null {
  const parts = cron.trim().split(/\s+/);

  if (parts.length !== 5) {
    return null;
  }

  const parseField = (field: string, min: number, max: number): number[] => {
    if (field === '*') {
      return Array.from({ length: max - min + 1 }, (_, i) => min + i);
    }

    const values: number[] = [];
    const ranges = field.split(',');

    for (const range of ranges) {
      if (range.includes('-')) {
        const [start, end] = range.split('-').map(Number);
        for (let i = start; i <= end; i++) {
          values.push(i);
        }
      } else if (range.includes('/')) {
        const parts = range.split('/');
        const baseRaw = parts[0];
        const step = parseInt(parts[1], 10);
        const start = baseRaw === '*' ? min : parseInt(baseRaw, 10);
        for (let i = start; i <= max; i += step) {
          values.push(i);
        }
      } else {
        const num = parseInt(range, 10);
        if (!isNaN(num)) {
          values.push(num);
        }
      }
    }

    return [...new Set(values)].sort((a, b) => a - b);
  };

  try {
    return {
      minute: parseField(parts[0], 0, 59),
      hour: parseField(parts[1], 0, 23),
      dayOfMonth: parseField(parts[2], 1, 31),
      month: parseField(parts[3], 1, 12),
      dayOfWeek: parseField(parts[4], 0, 6),
    };
  } catch {
    return null;
  }
}

/**
 * 验证通知配置
 */
export function validateNotificationConfig(config: NotificationConfig): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!config.enabled) {
    return { valid: true, errors: [] };
  }

  if (!config.wechatWebhookUrl && !config.dingtalkWebhookUrl) {
    errors.push('至少需要配置一个 Webhook URL（企业微信或钉钉）');
  }

  if (config.wechatWebhookUrl && !validateWebhookUrl(config.wechatWebhookUrl, NotificationChannel.WECHAT_WORK)) {
    errors.push('企业微信 Webhook URL 格式不正确');
  }

  if (config.dingtalkWebhookUrl && !validateWebhookUrl(config.dingtalkWebhookUrl, NotificationChannel.DINGTALK)) {
    errors.push('钉钉 Webhook URL 格式不正确');
  }

  if (!config.defaultTarget) {
    errors.push('默认推送目标不能为空');
  }

  if (config.schedule?.enabled) {
    const parsed = parseCronExpression(config.schedule.cron);
    if (!parsed) {
      errors.push('定时推送 Cron 表达式格式不正确');
    }

    if (!config.schedule.targetDepartments || config.schedule.targetDepartments.length === 0) {
      errors.push('定时推送目标科室不能为空');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}