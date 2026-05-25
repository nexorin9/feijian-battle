/**
 * 双维度评分引擎
 * 实现完整度×时效性双维度评分引擎，支持分项打分和总分计算
 */

import {
  PreparationState,
  ScoreResult,
  Rule,
  PreparationItem,
} from '../shared/types';

/**
 * 完整度评分规则（已准备项/总准备项×100）
 */
export function calculateCompletenessScore(
  preparations: PreparationState[],
  allItems: PreparationItem[]
): number {
  if (allItems.length === 0) return 0;
  const completedCount = preparations.filter(p => p.completed).length;
  return Math.round((completedCount / allItems.length) * 100);
}

/**
 * 时效性评分规则（提前量系数+超时扣分）
 * @param timeSpent 用时（分钟）
 * @param timeLimit 时间限制（分钟）
 * @param expired 是否超时
 */
export function calculateTimelinessScore(
  timeSpent: number,
  timeLimit: number,
  expired: boolean
): number {
  if (expired) {
    // 超时：按超时比例扣分
    const overtimeMinutes = timeSpent - timeLimit;
    const overtimeRatio = overtimeMinutes / timeLimit;
    // 最多扣到40分
    const penalty = Math.min(overtimeRatio * 60, 60);
    return Math.max(0, Math.round(40 - penalty));
  }

  // 未超时：提前量系数
  const bufferRatio = (timeLimit - timeSpent) / timeLimit;
  // 基础分80 + 提前奖励（最多20分）
  const bonus = bufferRatio * 20;
  return Math.min(100, Math.round(80 + bonus));
}

/**
 * 计算分项详情（哪些项已准备、哪些遗漏）
 */
export function calculateRuleScores(
  preparations: PreparationState[],
  rules: Rule[]
): ScoreResult['ruleScores'] {
  return rules.map(rule => {
    const rulePreparations = preparations.filter(p =>
      rule.preparationItems.some(item => item.id === p.itemId)
    );
    const completedItems = rulePreparations.filter(p => p.completed).length;
    const totalItems = rule.preparationItems.length;
    const score = totalItems > 0
      ? Math.round((completedItems / totalItems) * 100)
      : 0;

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      score,
      completedItems,
      totalItems,
    };
  });
}

/**
 * 计算评分结果
 */
export function calculateScore(
  preparations: PreparationState[],
  rules: Rule[],
  timeSpent: number,
  timeLimit: number
): ScoreResult {
  const expired = timeSpent > timeLimit;

  // 收集所有准备项
  const allItems: PreparationItem[] = rules.flatMap(r => r.preparationItems);

  // 完整度得分
  const completenessScore = calculateCompletenessScore(preparations, allItems);

  // 时效性得分
  const timelinessScore = calculateTimelinessScore(timeSpent, timeLimit, expired);

  // 总分
  const totalScore = Math.round((completenessScore * 0.6 + timelinessScore * 0.4));

  // 完成项数量
  const completedCount = preparations.filter(p => p.completed).length;

  // 遗漏项列表
  const completedItemIds = new Set(
    preparations.filter(p => p.completed).map(p => p.itemId)
  );
  const missedItems = allItems.filter(item => !completedItemIds.has(item.id));

  // 分项详情
  const ruleScores = calculateRuleScores(preparations, rules);

  return {
    scenarioId: '',
    completenessScore,
    timelinessScore,
    totalScore,
    completedCount,
    totalCount: allItems.length,
    missedItems,
    ruleScores,
    timeSpent,
    timeLimit,
    expired,
  };
}

/**
 * 验证评分结果
 */
export function validateScoreResult(result: ScoreResult): boolean {
  if (result.completenessScore < 0 || result.completenessScore > 100) return false;
  if (result.timelinessScore < 0 || result.timelinessScore > 100) return false;
  if (result.totalScore < 0 || result.totalScore > 100) return false;
  if (result.completedCount < 0 || result.completedCount > result.totalCount) return false;
  if (result.missedItems.length !== result.totalCount - result.completedCount) return false;
  return true;
}