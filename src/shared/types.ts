/**
 * 医保飞检规则库数据模型
 * 定义规则库核心类型和接口
 */

/** 规则类型枚举 */
export enum RuleCategory {
  /** 费用审核 */
  FEE_AUDIT = 'fee_audit',
  /** 药品管理 */
  DRUG = 'drug',
  /** 诊疗项目 */
  DIAGNOSTIC = 'diagnostic',
  /** 耗材管理 */
  CONSUMABLE = 'consumable',
  /** 行为规范 */
  CONDUCT = 'conduct',
}

/** 规则严重程度 */
export enum RuleSeverity {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4,
}

/** 单个准备项 */
export interface PreparationItem {
  /** 准备项ID */
  id: string;
  /** 准备项名称 */
  name: string;
  /** 准备项描述 */
  description: string;
  /** 是否必做 */
  required: boolean;
  /** 建议完成时长（分钟） */
  suggestedTime: number;
}

/** 医保飞检规则 */
export interface Rule {
  /** 规则ID */
  id: string;
  /** 规则名称 */
  name: string;
  /** 规则类型 */
  category: RuleCategory;
  /** 关联科室 */
  department: string;
  /** 准备项列表 */
  preparationItems: PreparationItem[];
  /** 阈值/限量（如超过则违规） */
  threshold?: {
    /** 类型：数量、金额、比例 */
    type: 'count' | 'amount' | 'ratio';
    /** 最大值 */
    maxValue?: number;
    /** 最小值 */
    minValue?: number;
    /** 单位 */
    unit?: string;
  };
  /** 违规后果 */
  violationPenalty: string;
  /** 规则严重程度 */
  severity: RuleSeverity;
  /** 规则说明 */
  description: string;
  /** 常见违规形式 */
  commonViolations: string[];
  /** 法规依据 */
  legalBasis?: string;
  /** 规则版本 */
  version?: string;
}

/** 场景难度系数 */
export enum Difficulty {
  EASY = 0.3,
  MEDIUM = 0.5,
  HARD = 0.7,
}

/** 飞检场景 */
export interface InspectionScenario {
  /** 场景ID */
  id: string;
  /** 场景名称 */
  name: string;
  /** 场景描述 */
  description: string;
  /** 难度系数 */
  difficulty: Difficulty;
  /** 关联规则 */
  rules: Rule[];
  /** 时间限制（分钟） */
  timeLimit: number;
  /** 适用科室 */
  applicableDepartments: string[];
  /** 创建时间 */
  createdAt: Date;
}

/** 准备状态 */
export interface PreparationState {
  /** 准备项ID */
  itemId: string;
  /** 规则ID */
  ruleId: string;
  /** 是否已完成 */
  completed: boolean;
  /** 完成时间戳 */
  completedAt?: number;
  /** 完成用时（分钟） */
  timeSpent?: number;
}

/** 评分结果 */
export interface ScoreResult {
  /** 场景ID */
  scenarioId: string;
  /** 完整度得分（0-100） */
  completenessScore: number;
  /** 时效性得分（0-100） */
  timelinessScore: number;
  /** 总分（0-100） */
  totalScore: number;
  /** 完成项数量 */
  completedCount: number;
  /** 总项数量 */
  totalCount: number;
  /** 遗漏项列表 */
  missedItems: PreparationItem[];
  /** 各规则得分详情 */
  ruleScores: {
    ruleId: string;
    ruleName: string;
    score: number;
    completedItems: number;
    totalItems: number;
  }[];
  /** 用时（分钟） */
  timeSpent: number;
  /** 时间限制（分钟） */
  timeLimit: number;
  /** 是否超时 */
  expired: boolean;
}

/** 备战不足清单项 */
export interface DeficiencyItem {
  /** 规则ID */
  ruleId: string;
  /** 规则名称 */
  ruleName: string;
  /** 遗漏项 */
  missedItem: PreparationItem;
  /** 优先级（1最高） */
  priority: number;
  /** 建议行动 */
  recommendedAction: string;
  /** 严重程度 */
  severity: RuleSeverity;
  /** 遗漏原因分析 */
  reason: string;
}

/** 备战不足报告 */
export interface DeficiencyReport {
  /** 报告ID */
  id: string;
  /** 场景ID */
  scenarioId: string;
  /** 评分结果 */
  scoreResult: ScoreResult;
  /** 不足项列表（按优先级排序） */
  deficiencyItems: DeficiencyItem[];
  /** 生成时间 */
  generatedAt: Date;
  /** 总体改进建议 */
  overallRecommendation: string;
}

/** 游戏记录 */
export interface GameRecord {
  /** 记录ID */
  id: string;
  /** 场景ID */
  scenarioId: string;
  /** 场景名称 */
  scenarioName: string;
  /** 得分 */
  score: number;
  /** 完成时间 */
  completedAt: Date;
  /** 用时（分钟） */
  timeSpent: number;
  /** 是否超时 */
  expired: boolean;
  /** 用户ID（可选） */
  userId?: string;
  /** 科室（可选） */
  department?: string;
}

/** 排行榜条目 */
export interface LeaderboardEntry {
  /** 用户ID或科室ID */
  odId: string;
  /** 名称 */
  name: string;
  /** 总积分 */
  totalScore: number;
  /** 参赛场次 */
  gamesPlayed: number;
  /** 胜率 */
  winRate: number;
  /** 当前连胜 */
  currentStreak: number;
  /** 最高连胜 */
  bestStreak: number;
  /** 赛季 */
  season: string;
}

/** 验证函数 */
export function validateRule(rule: Rule): boolean {
  if (!rule.id || !rule.name || !rule.category) {
    return false;
  }
  if (rule.preparationItems.length === 0) {
    return false;
  }
  return true;
}

export function validateScenario(scenario: InspectionScenario): boolean {
  if (!scenario.id || !scenario.name || scenario.rules.length === 0) {
    return false;
  }
  if (scenario.timeLimit <= 0) {
    return false;
  }
  return true;
}