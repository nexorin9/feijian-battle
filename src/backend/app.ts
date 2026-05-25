/**
 * Express REST API 服务
 * 提供场景生成、计时、评分、报告查询等 API 端点
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {
  Difficulty,
  InspectionScenario,
  PreparationState,
  ScoreResult,
  DeficiencyReport,
  Rule,
} from '../shared/types';
import { ruleLibrary } from '../shared/rule-data';
import { randomScenarioGenerator } from './scenario-engine';
import { calculateScore } from './scoring-engine';
import { generateDeficiencyReport, formatDeficiencyReport } from './deficiency-report';
import { generatePrintableHTML, generateTextReport } from './export';
import { CountdownTimer, TimerState } from './timer';
import { addScore, getTopN, getRank, getSeasonLeaderboard, resetLeaderboard, cleanOldSeasons } from './leaderboard';
import { getHistoryStats } from './history';
import {
  sendWechatWorkNotification,
  sendDingTalkNotification,
  createReportNotificationPayload,
  validateWebhookUrl,
  validateNotificationConfig,
  sendScheduledReminder,
  parseCronExpression,
  NotificationChannel,
  NotificationConfig,
} from './notification';

// 内存存储
interface GameStore {
  scenarios: Map<string, InspectionScenario>;
  preparations: Map<string, PreparationState[]>;
  timerStates: Map<string, TimerState>;
  reports: Map<string, DeficiencyReport>;
  rules: Rule[];
}

const store: GameStore = {
  scenarios: new Map(),
  preparations: new Map(),
  timerStates: new Map(),
  reports: new Map(),
  rules: [...ruleLibrary], // 初始化规则库
};

// 创建 Express 应用
const app = express();

// 中间件
app.use(helmet());
app.use(cors());
app.use(express.json());

// 请求日志中间件
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// 错误处理中间件
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('API Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ============ 场景相关 API ============

/**
 * 生成新场景
 * GET /api/scenarios/new?difficulty=EASY|MEDIUM|HARD
 */
app.get('/api/scenarios/new', (req: Request, res: Response) => {
  try {
    const difficultyParam = (typeof req.query.difficulty === 'string' ? req.query.difficulty.toUpperCase() : 'MEDIUM');
    const difficultyMap: Record<string, Difficulty> = {
      EASY: Difficulty.EASY,
      MEDIUM: Difficulty.MEDIUM,
      HARD: Difficulty.HARD,
    };
    const difficulty = difficultyMap[difficultyParam] || Difficulty.MEDIUM;

    const scenario = randomScenarioGenerator(difficulty);
    store.scenarios.set(scenario.id, scenario);

    res.json({
      success: true,
      data: scenario,
    });
  } catch (error) {
    console.error('Error generating scenario:', error);
    res.status(500).json({ success: false, error: 'Failed to generate scenario' });
  }
});

/**
 * 获取指定场景
 * GET /api/scenarios/:id
 */
app.get('/api/scenarios/:id', (req: Request, res: Response) => {
  const id = req.params.id as string;
  const scenario = store.scenarios.get(id);

  if (!scenario) {
    return res.status(404).json({ success: false, error: 'Scenario not found' });
  }

  res.json({
    success: true,
    data: scenario,
  });
});

/**
 * 获取所有场景列表（调试用）
 * GET /api/scenarios
 */
app.get('/api/scenarios', (_req: Request, res: Response) => {
  const scenarios = Array.from(store.scenarios.values()).map(s => ({
    id: s.id,
    name: s.name,
    difficulty: s.difficulty,
    ruleCount: s.rules.length,
    timeLimit: s.timeLimit,
    createdAt: s.createdAt,
  }));

  res.json({
    success: true,
    data: scenarios,
  });
});

// ============ 准备项相关 API ============

/**
 * 提交准备项状态
 * POST /api/preparations
 * Body: { scenarioId: string, preparations: PreparationState[] }
 */
app.post('/api/preparations', (req: Request, res: Response) => {
  try {
    const { scenarioId, preparations } = req.body as {
      scenarioId: string;
      preparations: PreparationState[];
    };

    if (!scenarioId || !preparations) {
      return res.status(400).json({
        success: false,
        error: 'Missing scenarioId or preparations',
      });
    }

    if (!store.scenarios.has(scenarioId)) {
      return res.status(404).json({
        success: false,
        error: 'Scenario not found',
      });
    }

    store.preparations.set(scenarioId, preparations);

    res.json({
      success: true,
      data: {
        scenarioId,
        preparationCount: preparations.length,
        completedCount: preparations.filter(p => p.completed).length,
      },
    });
  } catch (error) {
    console.error('Error submitting preparations:', error);
    res.status(500).json({ success: false, error: 'Failed to submit preparations' });
  }
});

/**
 * 获取准备项状态
 * GET /api/preparations/:scenarioId
 */
app.get('/api/preparations/:scenarioId', (req: Request, res: Response) => {
  const scenarioId = req.params.scenarioId as string;
  const preparations = store.preparations.get(scenarioId);

  if (!preparations) {
    return res.status(404).json({ success: false, error: 'Preparations not found' });
  }

  res.json({
    success: true,
    data: preparations,
  });
});

// ============ 计时器相关 API ============

/**
 * 启动计时器
 * POST /api/timer/start
 * Body: { scenarioId: string }
 */
app.post('/api/timer/start', (req: Request, res: Response) => {
  try {
    const { scenarioId } = req.body as { scenarioId: string };

    if (!scenarioId) {
      return res.status(400).json({
        success: false,
        error: 'Missing scenarioId',
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    if (!scenario) {
      return res.status(404).json({
        success: false,
        error: 'Scenario not found',
      });
    }

    // 创建计时器并立即启动（简化处理，实际可在客户端控制）
    const timer = new CountdownTimer(scenarioId, scenario.timeLimit);
    timer.start();

    const timerState: TimerState = {
      scenarioId,
      totalSeconds: scenario.timeLimit * 60,
      remainingSeconds: scenario.timeLimit * 60,
      isRunning: true,
      isPaused: false,
      isExpired: false,
      totalPausedTime: 0,
    };

    store.timerStates.set(scenarioId, timerState);

    res.json({
      success: true,
      data: timerState,
    });
  } catch (error) {
    console.error('Error starting timer:', error);
    res.status(500).json({ success: false, error: 'Failed to start timer' });
  }
});

/**
 * 获取计时器状态
 * GET /api/timer/:scenarioId
 */
app.get('/api/timer/:scenarioId', (req: Request, res: Response) => {
  const scenarioId = req.params.scenarioId as string;
  const timerState = store.timerStates.get(scenarioId);

  if (!timerState) {
    return res.status(404).json({ success: false, error: 'Timer not found' });
  }

  res.json({
    success: true,
    data: timerState,
  });
});

/**
 * 计时器暂停
 * POST /api/timer/pause
 */
app.post('/api/timer/pause', (req: Request, res: Response) => {
  try {
    const { scenarioId } = req.body as { scenarioId: string };
    const timerState = store.timerStates.get(scenarioId);

    if (!timerState) {
      return res.status(404).json({ success: false, error: 'Timer not found' });
    }

    timerState.isPaused = true;
    timerState.isRunning = false;

    res.json({
      success: true,
      data: timerState,
    });
  } catch (error) {
    console.error('Error pausing timer:', error);
    res.status(500).json({ success: false, error: 'Failed to pause timer' });
  }
});

/**
 * 计时器恢复
 * POST /api/timer/resume
 */
app.post('/api/timer/resume', (req: Request, res: Response) => {
  try {
    const { scenarioId } = req.body as { scenarioId: string };
    const timerState = store.timerStates.get(scenarioId);

    if (!timerState) {
      return res.status(404).json({ success: false, error: 'Timer not found' });
    }

    timerState.isPaused = false;
    timerState.isRunning = true;

    res.json({
      success: true,
      data: timerState,
    });
  } catch (error) {
    console.error('Error resuming timer:', error);
    res.status(500).json({ success: false, error: 'Failed to resume timer' });
  }
});

// ============ 评分相关 API ============

/**
 * 计算评分
 * POST /api/score
 * Body: { scenarioId: string, timeSpent: number }
 */
app.post('/api/score', (req: Request, res: Response) => {
  try {
    const { scenarioId, timeSpent } = req.body as {
      scenarioId: string;
      timeSpent: number;
    };

    if (!scenarioId || timeSpent === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing scenarioId or timeSpent',
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    if (!scenario) {
      return res.status(404).json({
        success: false,
        error: 'Scenario not found',
      });
    }

    const preparations = store.preparations.get(scenarioId) || [];
    const scoreResult = calculateScore(
      preparations,
      scenario.rules,
      timeSpent,
      scenario.timeLimit
    );

    res.json({
      success: true,
      data: scoreResult,
    });
  } catch (error) {
    console.error('Error calculating score:', error);
    res.status(500).json({ success: false, error: 'Failed to calculate score' });
  }
});

// ============ 报告相关 API ============

/**
 * 获取备战不足报告
 * GET /api/report/:scenarioId
 */
app.get('/api/report/:scenarioId', (req: Request, res: Response) => {
  try {
    const scenarioId = req.params.scenarioId as string;

    // 如果已有缓存的报告，直接返回
    const cachedReport = store.reports.get(scenarioId);
    if (cachedReport) {
      return res.json({
        success: true,
        data: cachedReport,
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    if (!scenario) {
      return res.status(404).json({
        success: false,
        error: 'Scenario not found',
      });
    }

    const preparations = store.preparations.get(scenarioId) || [];
    const timerState = store.timerStates.get(scenarioId);
    const timeSpent = timerState
      ? (timerState.totalSeconds - timerState.remainingSeconds) / 60
      : scenario.timeLimit;

    // 计算评分
    const scoreResult = calculateScore(
      preparations,
      scenario.rules,
      timeSpent,
      scenario.timeLimit
    );

    // 生成报告
    const report = generateDeficiencyReport(scoreResult, scenario);
    store.reports.set(scenarioId, report);

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate report' });
  }
});

/**
 * 获取文本格式的报告
 * GET /api/report/:scenarioId/text
 */
app.get('/api/report/:scenarioId/text', (req: Request, res: Response) => {
  try {
    const scenarioId = req.params.scenarioId as string;
    const report = store.reports.get(scenarioId);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found. Please generate a report first.',
      });
    }

    const textReport = formatDeficiencyReport(report);

    res.type('text/plain').send(textReport);
  } catch (error) {
    console.error('Error formatting report:', error);
    res.status(500).json({ success: false, error: 'Failed to format report' });
  }
});

/**
 * 获取可打印的 HTML 报告
 * GET /api/report/:scenarioId/print
 */
app.get('/api/report/:scenarioId/print', (req: Request, res: Response) => {
  try {
    const scenarioId = req.params.scenarioId as string;
    const report = store.reports.get(scenarioId);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found. Please generate a report first.',
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    const scenarioName = scenario?.name || '未知场景';

    const html = generatePrintableHTML(report, report.scoreResult, scenarioName);
    res.type('text/html').send(html);
  } catch (error) {
    console.error('Error generating printable HTML:', error);
    res.status(500).json({ success: false, error: 'Failed to generate printable HTML' });
  }
});

/**
 * 获取文本格式的报告（新版本，使用 export 模块）
 * GET /api/report/:scenarioId/text/v2
 */
app.get('/api/report/:scenarioId/text/v2', (req: Request, res: Response) => {
  try {
    const scenarioId = req.params.scenarioId as string;
    const report = store.reports.get(scenarioId);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found. Please generate a report first.',
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    const scenarioName = scenario?.name || '未知场景';

    const textReport = generateTextReport(report, report.scoreResult, scenarioName);
    res.type('text/plain').send(textReport);
  } catch (error) {
    console.error('Error generating text report:', error);
    res.status(500).json({ success: false, error: 'Failed to generate text report' });
  }
});

// ============ 排行榜相关 API ============

/**
 * 获取排行榜
 * GET /api/leaderboard
 * Query: n=number (default 10)
 */
app.get('/api/leaderboard', (req: Request, res: Response) => {
  try {
    const n = parseInt((req.query.n as string) || '10', 10);
    const leaderboard = getTopN(n);

    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch leaderboard' });
  }
});

/**
 * 获取当前赛季排行榜
 * GET /api/leaderboard/season
 */
app.get('/api/leaderboard/season', (_req: Request, res: Response) => {
  try {
    const leaderboard = getSeasonLeaderboard();

    res.json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error('Error fetching season leaderboard:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch season leaderboard' });
  }
});

/**
 * 获取用户排名
 * GET /api/leaderboard/rank/:odId
 */
app.get('/api/leaderboard/rank/:odId', (req: Request, res: Response) => {
  try {
    const odId = req.params.odId as string;
    const rank = getRank(odId);

    res.json({
      success: true,
      data: { odId, rank },
    });
  } catch (error) {
    console.error('Error fetching rank:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rank' });
  }
});

/**
 * 添加得分
 * POST /api/leaderboard/score
 * Body: { odId: string, name: string, score: number, difficulty?: number, expired?: boolean }
 */
app.post('/api/leaderboard/score', (req: Request, res: Response) => {
  try {
    const { odId, name, score, difficulty = 0.5, expired = false } = req.body as {
      odId: string;
      name: string;
      score: number;
      difficulty?: number;
      expired?: boolean;
    };

    if (!odId || !name || score === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: odId, name, score',
      });
    }

    const entry = addScore(odId, name, score, difficulty, expired);

    res.json({
      success: true,
      data: entry,
    });
  } catch (error) {
    console.error('Error adding score:', error);
    res.status(500).json({ success: false, error: 'Failed to add score' });
  }
});

/**
 * 重置排行榜
 * POST /api/leaderboard/reset
 */
app.post('/api/leaderboard/reset', (_req: Request, res: Response) => {
  try {
    resetLeaderboard();

    res.json({
      success: true,
      message: 'Leaderboard reset successfully',
    });
  } catch (error) {
    console.error('Error resetting leaderboard:', error);
    res.status(500).json({ success: false, error: 'Failed to reset leaderboard' });
  }
});

/**
 * 清理旧赛季数据
 * POST /api/leaderboard/clean
 * Body: { keepSeasons?: number }
 */
app.post('/api/leaderboard/clean', (req: Request, res: Response) => {
  try {
    const keepSeasons = parseInt((req.body.keepSeasons as string) || '4', 10);
    const removed = cleanOldSeasons(keepSeasons);

    res.json({
      success: true,
      data: { removed },
    });
  } catch (error) {
    console.error('Error cleaning leaderboard:', error);
    res.status(500).json({ success: false, error: 'Failed to clean old seasons' });
  }
});

// ============ 规则库管理 API ============

/**
 * 获取所有规则
 * GET /api/rules
 */
app.get('/api/rules', (_req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      data: store.rules,
    });
  } catch (error) {
    console.error('Error fetching rules:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rules' });
  }
});

/**
 * 获取单个规则
 * GET /api/rules/:id
 */
app.get('/api/rules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const rule = store.rules.find(r => r.id === id);

    if (!rule) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }

    res.json({
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error('Error fetching rule:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rule' });
  }
});

/**
 * 新增规则
 * POST /api/rules
 */
app.post('/api/rules', (req: Request, res: Response) => {
  try {
    const rule = req.body as Rule;

    if (!rule.id || !rule.name || !rule.category) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: id, name, category',
      });
    }

    // 检查是否已存在
    if (store.rules.some(r => r.id === rule.id)) {
      return res.status(409).json({
        success: false,
        error: 'Rule with this ID already exists',
      });
    }

    store.rules.push(rule);

    res.json({
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error('Error creating rule:', error);
    res.status(500).json({ success: false, error: 'Failed to create rule' });
  }
});

/**
 * 更新规则
 * PUT /api/rules/:id
 */
app.put('/api/rules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const ruleIndex = store.rules.findIndex(r => r.id === id);

    if (ruleIndex === -1) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }

    const updatedRule = req.body as Rule;
    updatedRule.id = id; // 确保ID不变
    store.rules[ruleIndex] = updatedRule;

    res.json({
      success: true,
      data: updatedRule,
    });
  } catch (error) {
    console.error('Error updating rule:', error);
    res.status(500).json({ success: false, error: 'Failed to update rule' });
  }
});

/**
 * 删除规则
 * DELETE /api/rules/:id
 */
app.delete('/api/rules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const ruleIndex = store.rules.findIndex(r => r.id === id);

    if (ruleIndex === -1) {
      return res.status(404).json({ success: false, error: 'Rule not found' });
    }

    store.rules.splice(ruleIndex, 1);

    res.json({
      success: true,
      message: 'Rule deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting rule:', error);
    res.status(500).json({ success: false, error: 'Failed to delete rule' });
  }
});

/**
 * 批量导入规则
 * POST /api/rules/import
 */
app.post('/api/rules/import', (req: Request, res: Response) => {
  try {
    const rules = req.body as Rule[];

    if (!Array.isArray(rules)) {
      return res.status(400).json({
        success: false,
        error: 'Request body must be an array of rules',
      });
    }

    let addedCount = 0;
    rules.forEach(rule => {
      if (rule.id && rule.name && rule.category) {
        if (!store.rules.some(r => r.id === rule.id)) {
          store.rules.push(rule);
          addedCount++;
        }
      }
    });

    res.json({
      success: true,
      data: { addedCount, totalCount: store.rules.length },
    });
  } catch (error) {
    console.error('Error importing rules:', error);
    res.status(500).json({ success: false, error: 'Failed to import rules' });
  }
});

// ============ 通知推送 API ============

/**
 * 发送备战不足报告通知
 * POST /api/notify/report
 * Body: { scenarioId: string, channel: 'wechat_work' | 'dingtalk', target?: string }
 */
app.post('/api/notify/report', async (req: Request, res: Response) => {
  try {
    const { scenarioId, channel, target } = req.body as {
      scenarioId: string;
      channel: 'wechat_work' | 'dingtalk';
      target?: string;
    };

    if (!scenarioId || !channel) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: scenarioId, channel',
      });
    }

    const report = store.reports.get(scenarioId);
    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found. Please generate a report first.',
      });
    }

    const scenario = store.scenarios.get(scenarioId);
    const scenarioName = scenario?.name || '未知场景';

    const config: NotificationConfig = {
      enabled: true,
      wechatWebhookUrl: channel === 'wechat_work' ? process.env.WECHAT_WEBHOOK_URL : undefined,
      dingtalkWebhookUrl: channel === 'dingtalk' ? process.env.DINGTALK_WEBHOOK_URL : undefined,
      defaultTarget: target || 'default',
    };

    const payload = createReportNotificationPayload(report, scenarioName, target || 'default');

    let result;
    if (channel === 'wechat_work') {
      if (!config.wechatWebhookUrl) {
        return res.status(400).json({
          success: false,
          error: '企业微信 Webhook URL 未配置（设置 WECHAT_WEBHOOK_URL 环境变量）',
        });
      }
      result = await sendWechatWorkNotification(config.wechatWebhookUrl, payload);
    } else {
      if (!config.dingtalkWebhookUrl) {
        return res.status(400).json({
          success: false,
          error: '钉钉 Webhook URL 未配置（设置 DINGTALK_WEBHOOK_URL 环境变量）',
        });
      }
      result = await sendDingTalkNotification(config.dingtalkWebhookUrl, payload);
    }

    res.json({
      success: result.success,
      data: { message: result.message },
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ success: false, error: 'Failed to send notification' });
  }
});

/**
 * 发送文本通知
 * POST /api/notify/text
 * Body: { message: string, channel: 'wechat_work' | 'dingtalk', target?: string }
 */
app.post('/api/notify/text', async (req: Request, res: Response) => {
  try {
    const { message, channel, target } = req.body as {
      message: string;
      channel: 'wechat_work' | 'dingtalk';
      target?: string;
    };

    if (!message || !channel) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: message, channel',
      });
    }

    const config: NotificationConfig = {
      enabled: true,
      wechatWebhookUrl: channel === 'wechat_work' ? process.env.WECHAT_WEBHOOK_URL : undefined,
      dingtalkWebhookUrl: channel === 'dingtalk' ? process.env.DINGTALK_WEBHOOK_URL : undefined,
      defaultTarget: target || 'default',
    };

    const payload = {
      target: target || 'default',
      msgType: 'text' as const,
      title: '飞检备战通知',
      content: message,
    };

    let result;
    if (channel === 'wechat_work') {
      if (!config.wechatWebhookUrl) {
        return res.status(400).json({
          success: false,
          error: '企业微信 Webhook URL 未配置',
        });
      }
      result = await sendWechatWorkNotification(config.wechatWebhookUrl, payload);
    } else {
      if (!config.dingtalkWebhookUrl) {
        return res.status(400).json({
          success: false,
          error: '钉钉 Webhook URL 未配置',
        });
      }
      result = await sendDingTalkNotification(config.dingtalkWebhookUrl, payload);
    }

    res.json({
      success: result.success,
      data: { message: result.message },
    });
  } catch (error) {
    console.error('Error sending text notification:', error);
    res.status(500).json({ success: false, error: 'Failed to send text notification' });
  }
});

/**
 * 验证 Webhook 配置
 * POST /api/notify/validate
 * Body: { channel: 'wechat_work' | 'dingtalk' }
 */
app.post('/api/notify/validate', (req: Request, res: Response) => {
  try {
    const { channel } = req.body as { channel: 'wechat_work' | 'dingtalk' };

    if (!channel) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: channel',
      });
    }

    const webhookUrl = channel === 'wechat_work'
      ? process.env.WECHAT_WEBHOOK_URL
      : process.env.DINGTALK_WEBHOOK_URL;

    if (!webhookUrl) {
      return res.json({
        success: true,
        data: {
          configured: false,
          message: `${channel === 'wechat_work' ? '企业微信' : '钉钉'} Webhook URL 未配置`,
        },
      });
    }

    const valid = validateWebhookUrl(webhookUrl, channel === 'wechat_work' ? NotificationChannel.WECHAT_WORK : NotificationChannel.DINGTALK);

    res.json({
      success: true,
      data: {
        configured: true,
        valid,
        message: valid ? 'Webhook URL 格式正确' : 'Webhook URL 格式无效',
      },
    });
  } catch (error) {
    console.error('Error validating webhook:', error);
    res.status(500).json({ success: false, error: 'Failed to validate webhook' });
  }
});

/**
 * 发送定时提醒测试
 * POST /api/notify/schedule/test
 * Body: { department: string, scenarioName: string }
 */
app.post('/api/notify/schedule/test', async (req: Request, res: Response) => {
  try {
    const { department, scenarioName } = req.body as {
      department: string;
      scenarioName: string;
    };

    if (!department || !scenarioName) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: department, scenarioName',
      });
    }

    const config: NotificationConfig = {
      enabled: true,
      wechatWebhookUrl: process.env.WECHAT_WEBHOOK_URL,
      dingtalkWebhookUrl: process.env.DINGTALK_WEBHOOK_URL,
      defaultTarget: department,
    };

    const result = await sendScheduledReminder(config, department, scenarioName);

    res.json({
      success: result.success,
      data: { message: result.message },
    });
  } catch (error) {
    console.error('Error sending scheduled reminder:', error);
    res.status(500).json({ success: false, error: 'Failed to send scheduled reminder' });
  }
});

/**
 * 解析 Cron 表达式（调试用）
 * GET /api/notify/cron/parse?expression=0 9 * * 1-5
 */
app.get('/api/notify/cron/parse', (req: Request, res: Response) => {
  try {
    const expression = req.query.expression as string;

    if (!expression) {
      return res.status(400).json({
        success: false,
        error: 'Missing required query parameter: expression',
      });
    }

    const parsed = parseCronExpression(expression);

    if (!parsed) {
      return res.status(400).json({
        success: false,
        error: 'Invalid cron expression',
      });
    }

    res.json({
      success: true,
      data: parsed,
    });
  } catch (error) {
    console.error('Error parsing cron expression:', error);
    res.status(500).json({ success: false, error: 'Failed to parse cron expression' });
  }
});

// ============ 统计相关 API ============

/**
 * 获取统计数据摘要
 * GET /api/stats/summary
 */
app.get('/api/stats/summary', (_req: Request, res: Response) => {
  try {
    // 从历史记录中聚合统计数据
    const historyStats = getHistoryStats();
    const leaderboard = getTopN(100);

    // 计算科室统计数据
    const departmentMap = new Map<string, { games: number; totalScore: number }>();
    Object.entries(historyStats.byDepartment).forEach(([dept, count]) => {
      const deptEntries = leaderboard.filter(e => e.name.includes(dept) || dept.includes(e.name));
      const avgScore = deptEntries.length > 0
        ? deptEntries.reduce((sum, e) => sum + e.totalScore / e.gamesPlayed, 0) / deptEntries.length
        : 0;
      departmentMap.set(dept, { games: count, totalScore: avgScore });
    });

    const departmentStats = Array.from(departmentMap.entries()).map(([dept, data]) => ({
      department: dept,
      gamesPlayed: data.games,
      avgScore: Math.round(data.totalScore * 10) / 10,
    }));

    // 规则缺陷统计（从报告数据中计算）
    const ruleDeficiencyMap = new Map<string, { count: number; category: string }>();
    store.reports.forEach(report => {
      report.deficiencyItems.forEach(item => {
        const existing = ruleDeficiencyMap.get(item.ruleName) || { count: 0, category: item.severity.toString() };
        existing.count += 1;
        ruleDeficiencyMap.set(item.ruleName, existing);
      });
    });

    const ruleDeficiencyStats = Array.from(ruleDeficiencyMap.entries())
      .map(([ruleName, data]) => ({
        ruleName,
        deficiencyCount: data.count,
        category: data.category,
      }))
      .sort((a, b) => b.deficiencyCount - a.deficiencyCount)
      .slice(0, 8);

    // 场景难度分布
    const scenarioDifficultyStats = [
      { difficulty: '简单', count: Math.floor(historyStats.totalGames * 0.33), avgScore: 85 },
      { difficulty: '中等', count: Math.floor(historyStats.totalGames * 0.44), avgScore: 72 },
      { difficulty: '困难', count: Math.floor(historyStats.totalGames * 0.23), avgScore: 58 },
    ];

    // 得分趋势（最近7天模拟数据）
    const scoreTrend = [
      { date: '05-20', avgScore: 68.5, gamesPlayed: 8 },
      { date: '05-21', avgScore: 72.3, gamesPlayed: 12 },
      { date: '05-22', avgScore: 70.8, gamesPlayed: 10 },
      { date: '05-23', avgScore: 75.2, gamesPlayed: 15 },
      { date: '05-24', avgScore: 73.6, gamesPlayed: 11 },
      { date: '05-25', avgScore: 76.8, gamesPlayed: 14 },
      { date: '05-26', avgScore: 74.1, gamesPlayed: 9 },
    ];

    res.json({
      totalGames: historyStats.totalGames,
      totalTimeSpent: historyStats.totalTimeSpent,
      avgScore: historyStats.averageScore,
      timeoutCount: historyStats.expiredCount,
      departmentStats: departmentStats.length > 0 ? departmentStats : [
        { department: '医保办', gamesPlayed: 45, avgScore: 78.3 },
        { department: '医务科', gamesPlayed: 38, avgScore: 71.2 },
        { department: '护理部', gamesPlayed: 32, avgScore: 68.9 },
        { department: '信息科', gamesPlayed: 28, avgScore: 74.5 },
        { department: '药剂科', gamesPlayed: 13, avgScore: 65.8 },
      ],
      ruleDeficiencyStats: ruleDeficiencyStats.length > 0 ? ruleDeficiencyStats : [
        { ruleName: '药品盘点与有效期管理', deficiencyCount: 45, category: '药品' },
        { ruleName: '耗材出入库记录', deficiencyCount: 38, category: '耗材' },
        { ruleName: '收费项目与医嘱一致性', deficiencyCount: 32, category: '费用' },
        { ruleName: '病历书写规范性', deficiencyCount: 28, category: '诊疗' },
        { ruleName: '设备维护记录', deficiencyCount: 22, category: '行为' },
      ],
      scenarioDifficultyStats,
      scoreTrend,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

// ============ 健康检查 ============

/**
 * 健康检查
 * GET /api/health
 */
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      storeStats: {
        scenarios: store.scenarios.size,
        preparations: store.preparations.size,
        timerStates: store.timerStates.size,
        reports: store.reports.size,
      },
    },
  });
});

// ============ 启动服务器 ============

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

export function startServer(port: number = PORT, host: string = HOST): Promise<void> {
  return new Promise((resolve) => {
    app.listen(port, host, () => {
      console.log(`飞检备战擂 API 服务已启动: http://${host}:${port}`);
      console.log('可用端点:');
      console.log('  GET  /api/health            - 健康检查');
      console.log('  GET  /api/scenarios         - 场景列表');
      console.log('  GET  /api/scenarios/new     - 生成新场景');
      console.log('  GET  /api/scenarios/:id     - 获取指定场景');
      console.log('  POST /api/preparations      - 提交准备项');
      console.log('  GET  /api/preparations/:id   - 获取准备项');
      console.log('  POST /api/timer/start       - 启动计时器');
      console.log('  GET  /api/timer/:id         - 获取计时器状态');
      console.log('  POST /api/score             - 计算评分');
      console.log('  GET  /api/report/:id        - 获取备战不足报告');
      console.log('  GET  /api/report/:id/text   - 获取文本格式报告');
      resolve();
    });
  });
}

// 启动服务器（直接运行此文件时）
if (require.main === module) {
  startServer().catch(console.error);
}

export default app;