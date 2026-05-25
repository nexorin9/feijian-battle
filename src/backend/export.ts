/**
 * 打印导出功能模块
 * 生成 PDF 报告和可打印的 HTML
 */

import { DeficiencyReport, ScoreResult } from '../shared/types';

// PDF 生成器接口（后续可扩展）
export interface PDFGenerator {
  generate(report: DeficiencyReport, score: ScoreResult): Buffer;
}

// 生成可打印的 HTML 报告
export function generatePrintableHTML(
  report: DeficiencyReport,
  score: ScoreResult,
  scenarioName: string
): string {
  const itemsHTML = report.deficiencyItems
    .map(
      (item, index) => `
      <tr style="background: ${index % 2 === 0 ? '#ffffff' : '#f9f9f9'}">
        <td style="padding: 12px; border: 1px solid #ddd;">${item.ruleName}</td>
        <td style="padding: 12px; border: 1px solid #ddd;">${item.missedItem.name}</td>
        <td style="padding: 12px; border: 1px solid #ddd;">
          <span style="background: ${
            item.priority === 1
              ? '#dc2626'
              : item.priority === 2
              ? '#f59e0b'
              : item.priority === 3
              ? '#3b82f6'
              : '#6b7280'
          }; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px;">
            ${item.priority === 1 ? '紧急' : item.priority === 2 ? '重要' : item.priority === 3 ? '一般' : '可选'}
          </span>
        </td>
        <td style="padding: 12px; border: 1px solid #ddd;">${item.recommendedAction}</td>
        <td style="padding: 12px; border: 1px solid #ddd;">${item.reason}</td>
      </tr>
    `
    )
    .join('');

  const summaryCardsHTML = `
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 24px 0;">
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; text-align: center;">
        <div style="font-size: 32px; font-weight: bold; color: #667eea;">${score.totalScore}</div>
        <div style="font-size: 12px; color: #666;">综合得分</div>
      </div>
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; text-align: center;">
        <div style="font-size: 32px; font-weight: bold; color: #10b981;">${score.completenessScore}</div>
        <div style="font-size: 12px; color: #666;">完整度</div>
      </div>
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; text-align: center;">
        <div style="font-size: 32px; font-weight: bold; color: #f59e0b;">${score.timelinessScore}</div>
        <div style="font-size: 12px; color: #666;">时效性</div>
      </div>
    </div>
  `;

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>飞检备战演练报告 - ${scenarioName}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
        padding: 40px;
        max-width: 900px;
        margin: 0 auto;
        color: #333;
        line-height: 1.6;
      }
      h1 {
        color: #1a1a2e;
        border-bottom: 3px solid #667eea;
        padding-bottom: 12px;
        margin-bottom: 24px;
        font-size: 24px;
      }
      h2 {
        color: #1a1a2e;
        margin: 24px 0 12px;
        font-size: 18px;
        border-left: 4px solid #667eea;
        padding-left: 12px;
      }
      .header-info {
        background: #f8f9fa;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 24px;
      }
      .header-info p { margin: 8px 0; }
      .summary-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin: 24px 0;
      }
      .summary-card {
        background: #f5f5f5;
        padding: 16px;
        border-radius: 8px;
        text-align: center;
      }
      .summary-card .value { font-size: 32px; font-weight: bold; color: #667eea; }
      .summary-card .label { font-size: 12px; color: #666; margin-top: 4px; }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 24px 0;
        font-size: 14px;
      }
      th, td {
        border: 1px solid #ddd;
        padding: 12px;
        text-align: left;
      }
      th {
        background: #667eea;
        color: white;
        font-weight: 600;
      }
      tr:nth-child(even) { background: #f9f9f9; }
      .priority-urgent { background: #dc2626; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
      .priority-important { background: #f59e0b; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
      .priority-normal { background: #3b82f6; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
      .priority-optional { background: #6b7280; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
      .overall-recommendation {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        border-radius: 8px;
        margin: 24px 0;
      }
      .overall-recommendation h3 { margin-bottom: 8px; }
      .footer {
        margin-top: 40px;
        padding-top: 20px;
        border-top: 1px solid #eee;
        text-align: center;
        font-size: 12px;
        color: #999;
      }
      .badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 12px;
        margin-right: 8px;
        margin-bottom: 8px;
      }
      .badge-expired { background: #fee2e2; color: #dc2626; }
      .badge-completed { background: #d1fae5; color: #059669; }
      @media print {
        body { padding: 20px; }
        .no-print { display: none; }
      }
    </style>
  </head>
  <body>
    <h1>飞检备战演练报告</h1>

    <div class="header-info">
      <p><strong>场景名称：</strong>${scenarioName}</p>
      <p><strong>生成时间：</strong>${new Date().toLocaleString('zh-CN')}</p>
      <p>
        <strong>状态：</strong>
        <span class="badge ${score.expired ? 'badge-expired' : 'badge-completed'}">
          ${score.expired ? '已超时' : '已完成'}
        </span>
      </p>
      <p><strong>用时：</strong>${score.timeSpent.toFixed(1)} 分钟 / ${score.timeLimit} 分钟</p>
    </div>

    <h2>评分汇总</h2>
    ${summaryCardsHTML}

    <h2>备战不足清单（共 ${report.deficiencyItems.length} 项）</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 18%;">规则名称</th>
          <th style="width: 20%;">遗漏项</th>
          <th style="width: 10%;">优先级</th>
          <th style="width: 25%;">建议行动</th>
          <th style="width: 27%;">遗漏原因</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHTML}
      </tbody>
    </table>

    <div class="overall-recommendation">
      <h3>📋 总体改进建议</h3>
      <p>${report.overallRecommendation}</p>
    </div>

    <div class="footer">
      <p>本报告仅作为演练参考，不作为正式医保审核依据</p>
      <p>飞检备战擂 - 医保飞行检查规则演练沙盘</p>
    </div>
  </body>
</html>`;
}

// 生成纯文本报告（用于 CLI 或日志）
export function generateTextReport(
  report: DeficiencyReport,
  score: ScoreResult,
  scenarioName: string
): string {
  const lines: string[] = [
    '═'.repeat(60),
    '  飞检备战演练报告',
    '═'.repeat(60),
    '',
    `场景：${scenarioName}`,
    `生成时间：${new Date().toLocaleString('zh-CN')}`,
    `状态：${score.expired ? '⚠️ 已超时' : '✅ 已完成'}`,
    `用时：${score.timeSpent.toFixed(1)} 分钟 / ${score.timeLimit} 分钟`,
    '',
    '─'.repeat(60),
    '  评分汇总',
    '─'.repeat(60),
    `  综合得分：${score.totalScore} 分`,
    `  完整度：${score.completenessScore} 分（${score.completedCount}/${score.totalCount} 项）`,
    `  时效性：${score.timelinessScore} 分`,
    '',
    '─'.repeat(60),
    `  备战不足清单（共 ${report.deficiencyItems.length} 项）`,
    '─'.repeat(60),
    '',
  ];

  report.deficiencyItems.forEach((item, index) => {
    const priorityLabel =
      item.priority === 1 ? '🔴 紧急' : item.priority === 2 ? '🟡 重要' : item.priority === 3 ? '🔵 一般' : '⚪ 可选';
    lines.push(`${index + 1}. ${item.ruleName} - ${item.missedItem.name}`);
    lines.push(`   优先级：${priorityLabel}`);
    lines.push(`   建议行动：${item.recommendedAction}`);
    lines.push(`   遗漏原因：${item.reason}`);
    lines.push('');
  });

  lines.push('─'.repeat(60));
  lines.push('  总体改进建议');
  lines.push('─'.repeat(60));
  lines.push(report.overallRecommendation);
  lines.push('');
  lines.push('═'.repeat(60));
  lines.push('  本报告仅作为演练参考，不作为正式医保审核依据');
  lines.push('  飞检备战擂 - 医保飞行检查规则演练沙盘');
  lines.push('═'.repeat(60));

  return lines.join('\n');
}

// 验证报告数据是否有效
export function validateReportData(report: DeficiencyReport, score: ScoreResult): boolean {
  if (!report || !score) {
    return false;
  }
  if (!report.scenarioId || !report.deficiencyItems) {
    return false;
  }
  if (typeof score.totalScore !== 'number' || score.totalScore < 0 || score.totalScore > 100) {
    return false;
  }
  return true;
}

// 导出类型
export type { DeficiencyReport, ScoreResult } from '../shared/types';