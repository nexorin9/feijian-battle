/**
 * 备战不足清单生成器
 * 从评分结果生成备战不足清单，输出待补充项列表和优先级排序
 */

import {
  ScoreResult,
  DeficiencyItem,
  DeficiencyReport,
  InspectionScenario,
  RuleSeverity,
  PreparationItem,
} from '../shared/types';

/**
 * 计算优先级分数（用于排序）
 * 规则严重程度权重最高，遗漏概率次之
 */
function calculatePriorityScore(item: DeficiencyItem): number {
  // 优先级分数 = 严重程度权重 × 100 + (5 - 优先级) × 10
  // 严重程度 CRITICAL=4, HIGH=3, MEDIUM=2, LOW=1
  const severityWeight = item.severity * 100;
  const priorityBonus = (5 - item.priority) * 10;
  return severityWeight + priorityBonus;
}

/**
 * 生成遗漏原因分析
 */
function generateReason(item: PreparationItem, ruleName: string): string {
  const reasons: string[] = [];

  if (item.required) {
    reasons.push('该项为必做准备项');
  }

  if (item.suggestedTime > 30) {
    reasons.push(`建议完成时长较长（${item.suggestedTime}分钟），可能因时间不足被遗漏`);
  }

  if (reasons.length === 0) {
    reasons.push(`规则「${ruleName}」的准备项准备不充分`);
  }

  return reasons.join('；');
}

/**
 * 生成建议行动
 */
function generateRecommendation(item: PreparationItem, ruleName: string): string {
  const recommendations: string[] = [];

  if (item.required) {
    recommendations.push('该项为必做项，建议优先完成');
  }

  recommendations.push(`核对「${ruleName}」规则要求，确认材料是否齐全`);

  if (item.description) {
    recommendations.push(`补充说明：${item.description}`);
  }

  return recommendations.join('；');
}

/**
 * 从评分结果生成备战不足清单
 */
export function generateDeficiencyReport(
  scoreResult: ScoreResult,
  scenario: InspectionScenario
): DeficiencyReport {
  const deficiencyItems: DeficiencyItem[] = [];

  // 遍历所有规则和准备项
  for (const rule of scenario.rules) {
    for (const item of rule.preparationItems) {
      // 检查该项是否被遗漏
      const isMissed = scoreResult.missedItems.some(m => m.id === item.id);
      if (!isMissed) {
        continue; // 只处理遗漏项
      }

      // 计算优先级（基于规则严重程度和遗漏概率）
      let priority: number;
      switch (rule.severity) {
        case RuleSeverity.CRITICAL:
          priority = 1;
          break;
        case RuleSeverity.HIGH:
          priority = item.required ? 2 : 3;
          break;
        case RuleSeverity.MEDIUM:
          priority = item.required ? 3 : 4;
          break;
        case RuleSeverity.LOW:
        default:
          priority = item.required ? 4 : 5;
          break;
      }

      const deficiencyItem: DeficiencyItem = {
        ruleId: rule.id,
        ruleName: rule.name,
        missedItem: item,
        priority,
        recommendedAction: generateRecommendation(item, rule.name),
        severity: rule.severity,
        reason: generateReason(item, rule.name),
      };

      deficiencyItems.push(deficiencyItem);
    }
  }

  // 按优先级排序（先按priority升序，相同priority按severity降序）
  deficiencyItems.sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    return b.severity - a.severity;
  });

  // 重新分配优先级号（确保1,2,3...连续）
  let currentPriority = 1;
  for (let i = 0; i < deficiencyItems.length; i++) {
    if (i > 0 && deficiencyItems[i].priority !== deficiencyItems[i - 1].priority) {
      currentPriority++;
    }
    deficiencyItems[i].priority = currentPriority;
  }

  // 生成总体改进建议
  const overallRecommendation = generateOverallRecommendation(
    deficiencyItems,
    scoreResult,
    scenario
  );

  // 生成报告ID
  const reportId = `DEF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  return {
    id: reportId,
    scenarioId: scenario.id,
    scoreResult,
    deficiencyItems,
    generatedAt: new Date(),
    overallRecommendation,
  };
}

/**
 * 生成总体改进建议
 */
function generateOverallRecommendation(
  deficiencyItems: DeficiencyItem[],
  scoreResult: ScoreResult,
  scenario: InspectionScenario
): string {
  const suggestions: string[] = [];

  // 基于得分情况给出建议
  if (scoreResult.completenessScore < 50) {
    suggestions.push('完整度严重不足，建议系统性地梳理所有规则的必做准备项，优先确保必做项全部完成');
  } else if (scoreResult.completenessScore < 80) {
    suggestions.push('完整度有待提升，建议对照规则库逐项检查，查漏补缺');
  }

  // 基于超时情况给出建议
  if (scoreResult.expired) {
    suggestions.push('存在超时情况，建议优化时间分配，熟悉各规则的常规准备流程');
  } else if (scoreResult.timelinessScore < 85) {
    suggestions.push('时效性有改进空间，建议提升准备效率，合理规划时间');
  }

  // 基于遗漏项严重程度给出建议
  const criticalItems = deficiencyItems.filter(i => i.severity === RuleSeverity.CRITICAL);
  if (criticalItems.length > 0) {
    const criticalRules = [...new Set(criticalItems.map(i => i.ruleName))];
    suggestions.push(`重点关注高风险规则：${criticalRules.join('、')}，这些规则一旦被查实将面临严重处理`);
  }

  // 基于必做项遗漏情况给出建议
  const missedRequiredItems = deficiencyItems.filter(i => i.missedItem.required);
  if (missedRequiredItems.length > 0) {
    suggestions.push(`当前有${missedRequiredItems.length}项必做准备项未完成，请优先补齐`);
  }

  // 通用建议
  suggestions.push('建议定期进行模拟演练，熟悉备战流程，提升实战应对能力');

  return suggestions.join('；');
}

/**
 * 格式化报告为中文可读文本
 */
export function formatDeficiencyReport(report: DeficiencyReport): string {
  const lines: string[] = [];

  lines.push('='.repeat(60));
  lines.push('              备战不足清单报告');
  lines.push('='.repeat(60));
  lines.push('');

  lines.push(`报告编号：${report.id}`);
  lines.push(`生成时间：${report.generatedAt.toLocaleString('zh-CN')}`);
  lines.push(`关联场景：${report.scenarioId}`);
  lines.push('');

  lines.push('─'.repeat(60));
  lines.push('评分摘要');
  lines.push('─'.repeat(60));
  lines.push(`完整度得分：${report.scoreResult.completenessScore}分`);
  lines.push(`时效性得分：${report.scoreResult.timelinessScore}分`);
  lines.push(`总分：${report.scoreResult.totalScore}分`);
  lines.push(`完成项数：${report.scoreResult.completedCount}/${report.scoreResult.totalCount}`);
  lines.push(`用时：${report.scoreResult.timeSpent}分钟`);
  lines.push(`状态：${report.scoreResult.expired ? '超时' : '正常'}`);
  lines.push('');

  lines.push('─'.repeat(60));
  lines.push('不足项清单（按优先级排序）');
  lines.push('─'.repeat(60));

  if (report.deficiencyItems.length === 0) {
    lines.push('恭喜！所有准备项均已准备充分');
  } else {
    for (const item of report.deficiencyItems) {
      lines.push('');
      lines.push(`【优先级${item.priority}】${item.ruleName}`);
      lines.push(`  遗漏项：${item.missedItem.name}`);
      lines.push(`  严重程度：${getSeverityText(item.severity)}`);
      lines.push(`  遗漏原因：${item.reason}`);
      lines.push(`  建议行动：${item.recommendedAction}`);
    }
  }

  lines.push('');
  lines.push('─'.repeat(60));
  lines.push('总体改进建议');
  lines.push('─'.repeat(60));
  lines.push(report.overallRecommendation);
  lines.push('');
  lines.push('='.repeat(60));

  return lines.join('\n');
}

/**
 * 将严重程度枚举转换为中文文本
 */
function getSeverityText(severity: RuleSeverity): string {
  switch (severity) {
    case RuleSeverity.CRITICAL:
      return '严重';
    case RuleSeverity.HIGH:
      return '高';
    case RuleSeverity.MEDIUM:
      return '中等';
    case RuleSeverity.LOW:
    default:
      return '低';
  }
}

/**
 * 验证报告有效性
 */
export function validateDeficiencyReport(report: DeficiencyReport): boolean {
  if (!report.id || !report.scenarioId) {
    return false;
  }
  if (report.deficiencyItems.length === 0) {
    return true; // 没有不足项也是有效的
  }
  // 检查优先级是否连续
  const priorities = report.deficiencyItems.map(i => i.priority);
  const uniquePriorities = [...new Set(priorities)].sort((a, b) => a - b);
  for (let i = 0; i < uniquePriorities.length; i++) {
    if (uniquePriorities[i] !== i + 1) {
      return false;
    }
  }
  return true;
}