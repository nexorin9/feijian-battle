/**
 * 前端类型定义
 */

/** 规则类型枚举 */
export const RuleCategory = {
  FEE_AUDIT: 'fee_audit',
  DRUG: 'drug',
  DIAGNOSTIC: 'diagnostic',
  CONSUMABLE: 'consumable',
  CONDUCT: 'conduct',
} as const;
export type RuleCategory = typeof RuleCategory[keyof typeof RuleCategory];

/** 规则严重程度 */
export const RuleSeverity = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
  CRITICAL: 4,
} as const;
export type RuleSeverity = typeof RuleSeverity[keyof typeof RuleSeverity];

/** 单个准备项 */
export interface PreparationItem {
  id: string;
  name: string;
  description: string;
  required: boolean;
  suggestedTime: number;
}

/** 医保飞检规则 */
export interface Rule {
  id: string;
  name: string;
  category: RuleCategory;
  department: string;
  preparationItems: PreparationItem[];
  threshold?: {
    type: 'count' | 'amount' | 'ratio';
    maxValue?: number;
    minValue?: number;
    unit?: string;
  };
  violationPenalty: string;
  severity: RuleSeverity;
  description: string;
  commonViolations: string[];
  legalBasis?: string;
  version?: string;
}

/** 场景难度系数 */
export const Difficulty = {
  EASY: 0.3,
  MEDIUM: 0.5,
  HARD: 0.7,
} as const;
export type Difficulty = typeof Difficulty[keyof typeof Difficulty];

/** 飞检场景 */
export interface InspectionScenario {
  id: string;
  name: string;
  description: string;
  difficulty: Difficulty;
  rules: Rule[];
  timeLimit: number;
  applicableDepartments: string[];
  createdAt: Date;
}

/** 准备状态 */
export interface PreparationState {
  itemId: string;
  ruleId: string;
  completed: boolean;
  completedAt?: number;
  timeSpent?: number;
}

/** 评分结果 */
export interface ScoreResult {
  scenarioId: string;
  completenessScore: number;
  timelinessScore: number;
  totalScore: number;
  completedCount: number;
  totalCount: number;
  missedItems: PreparationItem[];
  ruleScores: {
    ruleId: string;
    ruleName: string;
    score: number;
    completedItems: number;
    totalItems: number;
  }[];
  timeSpent: number;
  timeLimit: number;
  expired: boolean;
}

/** 备战不足清单项 */
export interface DeficiencyItem {
  ruleId: string;
  ruleName: string;
  missedItem: PreparationItem;
  priority: number;
  recommendedAction: string;
  severity: RuleSeverity;
  reason: string;
}

/** 备战不足报告 */
export interface DeficiencyReport {
  id: string;
  scenarioId: string;
  scoreResult: ScoreResult;
  deficiencyItems: DeficiencyItem[];
  generatedAt: Date;
  overallRecommendation: string;
}