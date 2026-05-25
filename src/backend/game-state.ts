/**
 * 游戏状态管理模块
 * 管理游戏生命周期和状态转换
 */

import { InspectionScenario, PreparationState, ScoreResult } from '../shared/types';

/** 游戏状态枚举 */
export enum GameState {
  /** 初始化 */
  Init = 'init',
  /** 进行中 */
  InProgress = 'in_progress',
  /** 暂停 */
  Paused = 'paused',
  /** 已过期 */
  Expired = 'expired',
  /** 已完成 */
  Completed = 'completed',
}

/** 游戏会话信息 */
export interface GameSession {
  /** 会话ID */
  id: string;
  /** 当前状态 */
  state: GameState;
  /** 关联场景 */
  scenario: InspectionScenario;
  /** 准备项状态 */
  preparations: PreparationState[];
  /** 评分结果 */
  scoreResult?: ScoreResult;
  /** 开始时间 */
  startTime?: Date;
  /** 结束时间 */
  endTime?: Date;
  /** 总暂停时长（秒） */
  totalPausedTime: number;
  /** 创建时间 */
  createdAt: Date;
}

/** 状态转换事件 */
export type GameStateEvent =
  | 'start'
  | 'pause'
  | 'resume'
  | 'submit'
  | 'timeout'
  | 'reset';

/** 有效状态转换映射 */
const VALID_TRANSITIONS: Record<GameState, GameStateEvent[]> = {
  [GameState.Init]: ['start'],
  [GameState.InProgress]: ['pause', 'submit', 'timeout'],
  [GameState.Paused]: ['resume', 'submit', 'timeout'],
  [GameState.Expired]: ['reset'],
  [GameState.Completed]: ['reset'],
};

/**
 * 检查状态转换是否有效
 */
function isValidTransition(from: GameState, event: GameStateEvent): boolean {
  return VALID_TRANSITIONS[from]?.includes(event) ?? false;
}

/**
 * 游戏会话管理器
 */
export class GameSessionManager {
  private sessions: Map<string, GameSession> = new Map();

  /**
   * 创建新游戏会话
   */
  createSession(scenario: InspectionScenario): GameSession {
    const id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const session: GameSession = {
      id,
      state: GameState.Init,
      scenario,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    this.sessions.set(id, session);
    return session;
  }

  /**
   * 获取会话
   */
  getSession(id: string): GameSession | undefined {
    return this.sessions.get(id);
  }

  /**
   * 更新会话中的准备项
   */
  updatePreparations(sessionId: string, preparations: PreparationState[]): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }

    if (session.state !== GameState.Init && session.state !== GameState.InProgress && session.state !== GameState.Paused) {
      console.warn(`Cannot update preparations in state: ${session.state}`);
      return false;
    }

    session.preparations = preparations;
    return true;
  }

  /**
   * 处理状态转换
   */
  transition(sessionId: string, event: GameStateEvent, data?: Partial<GameSession>): GameSession | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.error(`Session not found: ${sessionId}`);
      return undefined;
    }

    if (!isValidTransition(session.state, event)) {
      console.error(`Invalid transition: ${session.state} + ${event}`);
      return undefined;
    }

    switch (event) {
      case 'start':
        session.state = GameState.InProgress;
        session.startTime = new Date();
        break;

      case 'pause':
        session.state = GameState.Paused;
        break;

      case 'resume':
        session.state = GameState.InProgress;
        break;

      case 'submit':
        session.state = GameState.Completed;
        session.endTime = new Date();
        if (data?.scoreResult) {
          session.scoreResult = data.scoreResult;
        }
        break;

      case 'timeout':
        session.state = GameState.Expired;
        session.endTime = new Date();
        if (data?.scoreResult) {
          session.scoreResult = data.scoreResult;
        }
        break;

      case 'reset':
        // 重置为初始状态，但保留 scenario 和 id
        session.state = GameState.Init;
        session.preparations = [];
        session.scoreResult = undefined;
        session.startTime = undefined;
        session.endTime = undefined;
        session.totalPausedTime = 0;
        break;

      default:
        console.error(`Unhandled event: ${event}`);
        return undefined;
    }

    return session;
  }

  /**
   * 开始游戏
   */
  start(sessionId: string): GameSession | undefined {
    return this.transition(sessionId, 'start');
  }

  /**
   * 暂停游戏
   */
  pause(sessionId: string): GameSession | undefined {
    const session = this.transition(sessionId, 'pause');
    if (session && session.startTime) {
      // 跟踪暂停时长（简化处理）
      session.totalPausedTime += 1;
    }
    return session;
  }

  /**
   * 恢复游戏
   */
  resume(sessionId: string): GameSession | undefined {
    return this.transition(sessionId, 'resume');
  }

  /**
   * 提交结果
   */
  submit(sessionId: string, scoreResult: ScoreResult): GameSession | undefined {
    return this.transition(sessionId, 'submit', { scoreResult });
  }

  /**
   * 超时处理
   */
  timeout(sessionId: string, scoreResult: ScoreResult): GameSession | undefined {
    return this.transition(sessionId, 'timeout', { scoreResult });
  }

  /**
   * 重置会话
   */
  reset(sessionId: string): GameSession | undefined {
    return this.transition(sessionId, 'reset');
  }

  /**
   * 获取所有活跃会话
   */
  getActiveSessions(): GameSession[] {
    return Array.from(this.sessions.values()).filter(
      s => s.state === GameState.InProgress || s.state === GameState.Paused
    );
  }

  /**
   * 删除会话
   */
  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * 获取会话统计
   */
  getStats(): { total: number; byState: Record<GameState, number> } {
    const byState: Record<GameState, number> = {
      [GameState.Init]: 0,
      [GameState.InProgress]: 0,
      [GameState.Paused]: 0,
      [GameState.Expired]: 0,
      [GameState.Completed]: 0,
    };

    for (const session of this.sessions.values()) {
      byState[session.state]++;
    }

    return {
      total: this.sessions.size,
      byState,
    };
  }
}

/**
 * 验证游戏会话对象
 */
export function validateGameSession(session: GameSession): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!session.id) {
    errors.push('Session ID is required');
  }

  if (!session.scenario) {
    errors.push('Scenario is required');
  }

  if (!Object.values(GameState).includes(session.state)) {
    errors.push('Invalid game state');
  }

  if (session.startTime && session.endTime && session.startTime > session.endTime) {
    errors.push('Start time cannot be after end time');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 获取会话摘要
 */
export function getSessionSummary(session: GameSession): {
  id: string;
  state: GameState;
  scenarioName: string;
  preparationProgress: number;
  elapsedTime?: number;
} {
  const totalItems = session.scenario.rules.reduce(
    (sum, rule) => sum + rule.preparationItems.length,
    0
  );
  const completedItems = session.preparations.filter(p => p.completed).length;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  let elapsedTime: number | undefined;
  if (session.startTime) {
    const endTime = session.endTime || new Date();
    elapsedTime = Math.floor((endTime.getTime() - session.startTime.getTime()) / 1000);
    // 减去暂停时长
    elapsedTime -= session.totalPausedTime;
  }

  return {
    id: session.id,
    state: session.state,
    scenarioName: session.scenario.name,
    preparationProgress: Math.round(progress),
    elapsedTime,
  };
}

// 导出单例管理器
export const gameSessionManager = new GameSessionManager();