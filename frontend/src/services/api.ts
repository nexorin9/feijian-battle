import axios, { type AxiosInstance, type AxiosError } from 'axios';
import type {
  InspectionScenario,
  PreparationState,
  PreparationItem,
  ScoreResult,
  DeficiencyReport,
  Rule,
} from '../types';

// API base URL - defaults to local backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// Create axios instance with configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      console.error(`[API] Error ${error.response.status}:`, error.response.data);
    } else if (error.request) {
      console.error('[API] No response received:', error.message);
    } else {
      console.error('[API] Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

// ============== API Functions ==============

/**
 * Fetch a new random inspection scenario
 */
export async function fetchNewScenario(difficulty?: number): Promise<InspectionScenario> {
  const params = difficulty !== undefined ? { difficulty } : {};
  const response = await apiClient.get<InspectionScenario>('/scenarios/new', { params });
  return response.data;
}

/**
 * Get a specific scenario by ID
 */
export async function fetchScenario(scenarioId: string): Promise<InspectionScenario> {
  const response = await apiClient.get<InspectionScenario>(`/scenarios/${scenarioId}`);
  return response.data;
}

/**
 * Submit preparation items status
 */
export async function submitPreparations(
  scenarioId: string,
  preparations: PreparationState[]
): Promise<ScoreResult> {
  const response = await apiClient.post<ScoreResult>('/preparations', {
    scenarioId,
    preparations,
  });
  return response.data;
}

/**
 * Start the timer for a scenario
 */
export async function startTimer(scenarioId: string): Promise<{ started: boolean; startTime: number }> {
  const response = await apiClient.post<{ started: boolean; startTime: number }>('/timer/start', {
    scenarioId,
  });
  return response.data;
}

/**
 * Get current timer state
 */
export async function getTimerState(scenarioId: string): Promise<{
  remaining: number;
  isRunning: boolean;
  isPaused: boolean;
}> {
  const response = await apiClient.get(`/timer/${scenarioId}`);
  return response.data;
}

/**
 * Calculate score for current preparations
 */
export async function calculateScore(
  scenarioId: string,
  preparations: PreparationState[],
  timeSpent: number
): Promise<ScoreResult> {
  const response = await apiClient.post<ScoreResult>('/score', {
    scenarioId,
    preparations,
    timeSpent,
  });
  return response.data;
}

/**
 * Fetch deficiency report for a scenario
 */
export async function fetchReport(scenarioId: string): Promise<DeficiencyReport> {
  const response = await apiClient.get<DeficiencyReport>(`/report/${scenarioId}`);
  return response.data;
}

/**
 * Fetch leaderboard
 */
export async function fetchLeaderboard(limit: number = 10): Promise<{
  entries: Array<{
    userId: string;
    department: string;
    totalScore: number;
    gamesPlayed: number;
    winRate: number;
    seasonPoints: number;
  }>;
}> {
  const response = await apiClient.get('/leaderboard', { params: { limit } });
  return response.data;
}

/**
 * Fetch stats summary
 */
export async function fetchStatsSummary(): Promise<{
  totalGames: number;
  totalTimeSpent: number;
  avgScore: number;
  timeoutCount: number;
  departmentStats: { department: string; gamesPlayed: number; avgScore: number }[];
  ruleDeficiencyStats: { ruleName: string; deficiencyCount: number; category: string }[];
  scenarioDifficultyStats: { difficulty: string; count: number; avgScore: number }[];
  scoreTrend: { date: string; avgScore: number; gamesPlayed: number }[];
}> {
  const response = await apiClient.get('/stats/summary');
  return response.data;
}

/**
 * Add a score to the leaderboard
 */
export async function addScore(
  userId: string,
  score: number,
  department: string
): Promise<{ success: boolean }> {
  const response = await apiClient.post('/leaderboard', {
    userId,
    score,
    department,
  });
  return response.data;
}

// ============== Mock Data Layer ==============

// Mock scenario data for development without backend
const MOCK_RULES: Rule[] = [
  {
    id: 'rule-001',
    name: '药品适应症核查',
    category: 'drug',
    department: '药剂科',
    preparationItems: [
      { id: 'pi-001-1', name: '药品说明书', description: '准备相关药品说明书', required: true, suggestedTime: 5 },
      { id: 'pi-001-2', name: '处方笺', description: '准备历史处方记录', required: true, suggestedTime: 10 },
      { id: 'pi-001-3', name: '病历记录', description: '准备相关病历页', required: true, suggestedTime: 10 },
    ],
    threshold: { type: 'ratio', maxValue: 0.95 },
    violationPenalty: '暂停医保处方权',
    severity: 3,
    description: '核查药品适应症是否符合医保支付条件',
    commonViolations: ['超适应症用药', '用药剂量超标'],
    legalBasis: '《基本医疗保险药品目录》',
  },
  {
    id: 'rule-002',
    name: '一次性耗材使用核对',
    category: 'consumable',
    department: '物资科',
    preparationItems: [
      { id: 'pi-002-1', name: '耗材出库记录', description: '准备耗材出库明细', required: true, suggestedTime: 8 },
      { id: 'pi-002-2', name: '患者使用清单', description: '准备患者使用记录', required: true, suggestedTime: 8 },
      { id: 'pi-002-3', name: '库存盘点表', description: '准备库存盘点数据', required: false, suggestedTime: 5 },
    ],
    threshold: { type: 'count', maxValue: 100 },
    violationPenalty: '追回违规费用',
    severity: 2,
    description: '核查一次性耗材使用是否合规',
    commonViolations: ['耗材重复使用', '虚计耗材数量'],
    legalBasis: '《医疗服务价格项目规范》',
  },
  {
    id: 'rule-003',
    name: '检查检验项目合理性',
    category: 'diagnostic',
    department: '检验科',
    preparationItems: [
      { id: 'pi-003-1', name: '检验申请单', description: '准备检验申请单', required: true, suggestedTime: 5 },
      { id: 'pi-003-2', name: '结果报告单', description: '准备检验结果报告', required: true, suggestedTime: 5 },
      { id: 'pi-003-3', name: '收费清单', description: '准备费用明细', required: true, suggestedTime: 5 },
    ],
    threshold: { type: 'ratio', maxValue: 0.9 },
    violationPenalty: '扣减检查费',
    severity: 2,
    description: '核查检查检验项目是否存在过度医疗',
    commonViolations: ['重复检查', '套餐式检查'],
    legalBasis: '《临床检验项目管理规定》',
  },
];

const MOCK_SCENARIOS: InspectionScenario[] = [
  {
    id: 'scenario-001',
    name: '药剂科专项检查',
    description: '针对药剂科药品使用和管理进行飞行检查',
    difficulty: 0.5,
    rules: MOCK_RULES.filter((r) => r.category === 'drug'),
    timeLimit: 300,
    applicableDepartments: ['药剂科', '医务科'],
    createdAt: new Date(),
  },
  {
    id: 'scenario-002',
    name: '物资耗材专项检查',
    description: '针对物资科耗材管理进行飞行检查',
    difficulty: 0.3,
    rules: MOCK_RULES.filter((r) => r.category === 'consumable'),
    timeLimit: 240,
    applicableDepartments: ['物资科', '财务科'],
    createdAt: new Date(),
  },
  {
    id: 'scenario-003',
    name: '检验科综合检查',
    description: '针对检验科检查项目合理性进行飞行检查',
    difficulty: 0.7,
    rules: MOCK_RULES.filter((r) => r.category === 'diagnostic'),
    timeLimit: 360,
    applicableDepartments: ['检验科', '医务科', '医保办'],
    createdAt: new Date(),
  },
];

// Mock API implementations (used when backend is unavailable)
export const mockApi = {
  async fetchNewScenario(difficulty?: number): Promise<InspectionScenario> {
    await new Promise((resolve) => setTimeout(resolve, 300)); // Simulate network delay
    const filtered = difficulty
      ? MOCK_SCENARIOS.filter((s) => s.difficulty === difficulty)
      : MOCK_SCENARIOS;
    return filtered[Math.floor(Math.random() * filtered.length)] || MOCK_SCENARIOS[0];
  },

  async fetchScenario(scenarioId: string): Promise<InspectionScenario> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const scenario = MOCK_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) throw new Error('Scenario not found');
    return scenario;
  },

  async fetchStatsSummary(): Promise<{
    totalGames: number;
    totalTimeSpent: number;
    avgScore: number;
    timeoutCount: number;
    departmentStats: { department: string; gamesPlayed: number; avgScore: number }[];
    ruleDeficiencyStats: { ruleName: string; deficiencyCount: number; category: string }[];
    scenarioDifficultyStats: { difficulty: string; count: number; avgScore: number }[];
    scoreTrend: { date: string; avgScore: number; gamesPlayed: number }[];
  }> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      totalGames: 156,
      totalTimeSpent: 4680,
      avgScore: 72.5,
      timeoutCount: 23,
      departmentStats: [
        { department: '医保办', gamesPlayed: 45, avgScore: 78.3 },
        { department: '医务科', gamesPlayed: 38, avgScore: 71.2 },
        { department: '护理部', gamesPlayed: 32, avgScore: 68.9 },
        { department: '信息科', gamesPlayed: 28, avgScore: 74.5 },
        { department: '药剂科', gamesPlayed: 13, avgScore: 65.8 },
      ],
      ruleDeficiencyStats: [
        { ruleName: '药品盘点与有效期管理', deficiencyCount: 45, category: '药品' },
        { ruleName: '耗材出入库记录', deficiencyCount: 38, category: '耗材' },
        { ruleName: '收费项目与医嘱一致性', deficiencyCount: 32, category: '费用' },
        { ruleName: '病历书写规范性', deficiencyCount: 28, category: '诊疗' },
        { ruleName: '设备维护记录', deficiencyCount: 22, category: '行为' },
        { ruleName: '抗菌药物使用管理', deficiencyCount: 18, category: '药品' },
        { ruleName: '特殊药品管理', deficiencyCount: 15, category: '药品' },
        { ruleName: '检查检验报告时限', deficiencyCount: 12, category: '诊疗' },
      ],
      scenarioDifficultyStats: [
        { difficulty: '简单', count: 52, avgScore: 85.2 },
        { difficulty: '中等', count: 68, avgScore: 71.8 },
        { difficulty: '困难', count: 36, avgScore: 58.4 },
      ],
      scoreTrend: [
        { date: '05-20', avgScore: 68.5, gamesPlayed: 8 },
        { date: '05-21', avgScore: 72.3, gamesPlayed: 12 },
        { date: '05-22', avgScore: 70.8, gamesPlayed: 10 },
        { date: '05-23', avgScore: 75.2, gamesPlayed: 15 },
        { date: '05-24', avgScore: 73.6, gamesPlayed: 11 },
        { date: '05-25', avgScore: 76.8, gamesPlayed: 14 },
        { date: '05-26', avgScore: 74.1, gamesPlayed: 9 },
      ],
    };
  },

  async submitPreparations(
    _scenarioId: string,
    preparations: PreparationState[]
  ): Promise<ScoreResult> {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const completedCount = preparations.filter((p) => p.completed).length;
    const totalCount = preparations.length || MOCK_RULES.reduce((sum, r) => sum + r.preparationItems.length, 0);
    const completenessScore = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    const timelinessScore = completenessScore * 0.9; // Simplified

    return {
      scenarioId: _scenarioId,
      completenessScore,
      timelinessScore,
      totalScore: completenessScore + timelinessScore,
      completedCount,
      totalCount,
      missedItems: [],
      ruleScores: MOCK_RULES.map((rule) => ({
        ruleId: rule.id,
        ruleName: rule.name,
        score: 75 + Math.random() * 25,
        completedItems: rule.preparationItems.filter((pi) =>
          preparations.some((p) => p.itemId === pi.id && p.completed)
        ).length,
        totalItems: rule.preparationItems.length,
      })),
      timeSpent: 180,
      timeLimit: 300,
      expired: false,
    };
  },

  async startTimer(scenarioId: string): Promise<{ started: boolean; startTime: number }> {
    // scenarioId kept for API parity
    void scenarioId;
    await new Promise((resolve) => setTimeout(resolve, 100));
    return { started: true, startTime: Date.now() };
  },

  async fetchReport(scenarioId: string): Promise<DeficiencyReport> {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const missedItems: PreparationItem[] = MOCK_RULES[0].preparationItems.slice(0, 1).map((item) => ({
      ...item,
      ruleId: MOCK_RULES[0].id,
    }));

    return {
      id: `report-${scenarioId}`,
      scenarioId,
      scoreResult: {
        scenarioId,
        completenessScore: 65,
        timelinessScore: 58,
        totalScore: 123,
        completedCount: 5,
        totalCount: 8,
        missedItems,
        ruleScores: [],
        timeSpent: 200,
        timeLimit: 300,
        expired: false,
      },
      deficiencyItems: [
        {
          ruleId: MOCK_RULES[0].id,
          ruleName: MOCK_RULES[0].name,
          missedItem: MOCK_RULES[0].preparationItems[0],
          priority: 1,
          recommendedAction: '立即补充该准备项',
          severity: 3,
          reason: '该准备项为必须项，遗漏将导致严重扣分',
        },
      ],
      generatedAt: new Date(),
      overallRecommendation: '建议加强日常材料整理工作',
    };
  },
};

// Check if we should use mock API (when backend is not available)
function shouldUseMock(): boolean {
  return import.meta.env.VITE_USE_MOCK_API === 'true' || !import.meta.env.VITE_API_BASE_URL;
}

// Export the appropriate API (mock or real)
export const api = shouldUseMock() ? mockApi : {
  fetchNewScenario,
  fetchScenario,
  submitPreparations,
  startTimer,
  getTimerState,
  calculateScore,
  fetchReport,
  fetchLeaderboard,
  addScore,
  fetchStatsSummary,
};

export { apiClient };
export default api;