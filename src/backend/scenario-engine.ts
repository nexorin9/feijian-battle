/**
 * 场景随机抽取引擎
 * 从规则库中随机抽取N条规则组成飞检场景，支持难度系数配置和规则去重
 */

import {
  Rule,
  RuleCategory,
  InspectionScenario,
  Difficulty,
  PreparationItem,
} from '../shared/types';
import { ruleLibrary, predefinedScenarios } from '../shared/rule-data';

/** 生成简单UUID */
function generateId(): string {
  return `scenario-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/** 难度系数与时间/评分权重映射 */
const DIFFICULTY_CONFIG = {
  [Difficulty.EASY]: {
    timeLimitMultiplier: 1.5,    // 时间更充裕
    scoreWeight: 1.0,           // 评分权重不变
    ruleCountBonus: 0,          // 额外规则数
  },
  [Difficulty.MEDIUM]: {
    timeLimitMultiplier: 1.0,
    scoreWeight: 1.0,
    ruleCountBonus: 2,
  },
  [Difficulty.HARD]: {
    timeLimitMultiplier: 0.7,   // 时间更紧张
    scoreWeight: 1.2,           // 评分权重更高
    ruleCountBonus: 4,
  },
};

/** 规则类别权重（用于平衡抽样） */
const CATEGORY_WEIGHTS: Record<RuleCategory, number> = {
  [RuleCategory.FEE_AUDIT]: 1.5,      // 费用审核最常见
  [RuleCategory.DRUG]: 1.2,
  [RuleCategory.DIAGNOSTIC]: 1.0,
  [RuleCategory.CONSUMABLE]: 1.0,
  [RuleCategory.CONDUCT]: 1.3,         // 行为规范权重较高
};

/**
 * 从数组中随机抽取指定数量的元素（不去重）
 */
function randomSample<T>(array: T[], count: number): T[] {
  if (count >= array.length) {
    return [...array];
  }
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * 根据权重随机抽取规则（确保覆盖多个类别）
 */
function weightedRandomSampleByCategory(
  rules: Rule[],
  count: number
): Rule[] {
  const result: Rule[] = [];
  const remaining = [...rules];
  const categories = Object.values(RuleCategory);

  // 首先确保每个类别至少有一条（如果规则总数足够）
  const categoriesPerRule = Math.max(1, Math.floor(count / categories.length));

  for (const category of categories) {
    const categoryRules = remaining.filter(r => r.category === category);
    if (categoryRules.length === 0) continue;

    // 按权重抽样
    const categoryCount = Math.min(
      categoriesPerRule,
      categoryRules.length,
      count - result.length
    );

    const weightedRules = categoryRules.map(r => ({
      rule: r,
      weight: CATEGORY_WEIGHTS[r.category] || 1.0,
    }));

    // 加权随机选择
    const selected = weightedRandomSelect(weightedRules, categoryCount);
    result.push(...selected);
    remaining.splice(0, categoryCount);
  }

  // 如果还没达到目标数量，继续随机抽取剩余规则
  while (result.length < count && remaining.length > 0) {
    const randomIndex = Math.floor(Math.random() * remaining.length);
    result.push(remaining.splice(randomIndex, 1)[0]);
  }

  return result;
}

/**
 * 加权随机选择
 */
function weightedRandomSelect(
  items: { rule: Rule; weight: number }[],
  count: number
): Rule[] {
  const result: Rule[] = [];
  const remaining = [...items];

  while (result.length < count && remaining.length > 0) {
    const totalWeight = remaining.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < remaining.length; i++) {
      random -= remaining[i].weight;
      if (random <= 0) {
        result.push(remaining[i].rule);
        remaining.splice(i, 1);
        break;
      }
    }
    // 防止死循环（如果随机值异常）
    if (random > 0 && remaining.length > 0) {
      result.push(remaining.pop()!.rule);
      break;
    }
  }

  return result;
}

/**
 * 计算场景的基础时间限制（分钟）
 */
function calculateBaseTimeLimit(rules: Rule[], difficulty: Difficulty): number {
  // 基础时间：每条规则 5-8 分钟
  const baseTimePerRule = 6;
  let baseTime = rules.length * baseTimePerRule;

  // 难度调整
  const config = DIFFICULTY_CONFIG[difficulty];
  baseTime = Math.floor(baseTime * config.timeLimitMultiplier);

  // 限制在合理范围内
  return Math.max(15, Math.min(60, baseTime));
}

/**
 * 生成随机飞检场景
 * @param difficulty 难度系数
 * @param ruleCount 规则数量（默认根据难度自动计算）
 * @param fixedSeed 是否使用固定种子（用于测试）
 */
export function randomScenarioGenerator(
  difficulty: Difficulty = Difficulty.MEDIUM,
  ruleCount?: number,
  fixedSeed?: string
): InspectionScenario {
  // 如果使用固定种子，设置随机数生成器
  if (fixedSeed) {
    // 简单的固定种子实现
    let hash = 0;
    for (let i = 0; i < fixedSeed.length; i++) {
      hash = ((hash << 5) - hash) + fixedSeed.charCodeAt(i);
      hash = hash & hash;
    }
    Math.random = () => {
      hash = Math.sin(hash) * 10000;
      return hash - Math.floor(hash);
    };
  }

  // 计算规则数量
  const config = DIFFICULTY_CONFIG[difficulty];
  const targetRuleCount = ruleCount || (5 + config.ruleCountBonus);

  // 根据类别权重抽取规则
  const selectedRules = weightedRandomSampleByCategory(ruleLibrary, targetRuleCount);

  // 计算时间限制
  const timeLimit = calculateBaseTimeLimit(selectedRules, difficulty);

  // 收集适用科室
  const departmentSet = new Set<string>();
  selectedRules.forEach(rule => {
    rule.department.split('/').forEach(dept => {
      departmentSet.add(dept.trim());
    });
  });

  // 生成场景
  const scenario: InspectionScenario = {
    id: generateId(),
    name: generateScenarioName(selectedRules),
    description: generateScenarioDescription(selectedRules),
    difficulty,
    rules: selectedRules,
    timeLimit,
    applicableDepartments: Array.from(departmentSet),
    createdAt: new Date(),
  };

  // 恢复随机数生成器（如果是固定种子）
  if (fixedSeed) {
    // 恢复为标准随机数生成器
    Math.random = () => Math.random();
  }

  return scenario;
}

/**
 * 生成场景名称
 */
function generateScenarioName(rules: Rule[]): string {
  const categories = new Set(rules.map(r => r.category));
  const categoryNames: Record<RuleCategory, string> = {
    [RuleCategory.FEE_AUDIT]: '费用管理',
    [RuleCategory.DRUG]: '药品器械',
    [RuleCategory.DIAGNOSTIC]: '诊疗项目',
    [RuleCategory.CONSUMABLE]: '耗材管理',
    [RuleCategory.CONDUCT]: '医疗行为',
  };

  if (categories.size === 1) {
    const category = Array.from(categories)[0];
    return `${categoryNames[category]}专项检查`;
  }

  return '综合飞检演练';
}

/**
 * 生成场景描述
 */
function generateScenarioDescription(rules: Rule[]): string {
  const categories = new Set(rules.map(r => r.category));
  const categoryNames: Record<RuleCategory, string> = {
    [RuleCategory.FEE_AUDIT]: '费用收取规范性',
    [RuleCategory.DRUG]: '药品管理与使用',
    [RuleCategory.DIAGNOSTIC]: '诊疗项目合理性',
    [RuleCategory.CONSUMABLE]: '耗材追溯与计费',
    [RuleCategory.CONDUCT]: '医疗行为规范性',
  };

  const descriptions = Array.from(categories).map(c => categoryNames[c]);
  return `针对${descriptions.join('、')}的飞行检查演练场景`;
}

/**
 * 获取难度系数对应的显示名称
 */
export function getDifficultyLabel(difficulty: Difficulty): string {
  const labels: Record<Difficulty, string> = {
    [Difficulty.EASY]: '简单',
    [Difficulty.MEDIUM]: '中等',
    [Difficulty.HARD]: '困难',
  };
  return labels[difficulty];
}

/**
 * 获取随机预定义场景（用于快速开始）
 */
export function getRandomPredefinedScenario(): InspectionScenario {
  const index = Math.floor(Math.random() * predefinedScenarios.length);
  return predefinedScenarios[index];
}

/**
 * 根据难度获取场景
 */
export function getScenarioByDifficulty(
  difficulty: Difficulty
): InspectionScenario {
  const filtered = predefinedScenarios.filter(s => s.difficulty === difficulty);
  if (filtered.length === 0) {
    return randomScenarioGenerator(difficulty);
  }
  return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * 计算难度系数（用于评分权重）
 */
export function calculateDifficultyWeight(difficulty: Difficulty): number {
  return DIFFICULTY_CONFIG[difficulty].scoreWeight;
}

/**
 * 验证场景是否有效
 */
export function validateInspectionScenario(scenario: InspectionScenario): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!scenario.id) {
    errors.push('场景ID不能为空');
  }
  if (!scenario.name) {
    errors.push('场景名称不能为空');
  }
  if (scenario.rules.length === 0) {
    errors.push('场景至少包含一条规则');
  }
  if (scenario.timeLimit <= 0) {
    errors.push('时间限制必须大于0');
  }
  if (scenario.applicableDepartments.length === 0) {
    errors.push('至少需要一个适用科室');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 获取场景中的所有准备项
 */
export function getAllPreparationItems(scenario: InspectionScenario): PreparationItem[] {
  const items: PreparationItem[] = [];
  const seenIds = new Set<string>();

  scenario.rules.forEach(rule => {
    rule.preparationItems.forEach(item => {
      if (!seenIds.has(item.id)) {
        items.push(item);
        seenIds.add(item.id);
      }
    });
  });

  return items;
}

/**
 * 计算场景中准备项总数
 */
export function getTotalPreparationItemCount(scenario: InspectionScenario): number {
  return getAllPreparationItems(scenario).length;
}