/**
 * 材料准备计时器系统
 * 实现倒计时计时器，支持场景时间限制配置，触发超时事件和进度追踪
 */

export type TimerEventType = 'start' | 'pause' | 'resume' | 'tick' | 'expire';

export interface TimerState {
  scenarioId: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  isExpired: boolean;
  startedAt?: number;
  pausedAt?: number;
  totalPausedTime: number;
}

export interface TimerEvent {
  type: TimerEventType;
  state: TimerState;
  timestamp: number;
}

export type TimerCallback = (event: TimerEvent) => void;

export class CountdownTimer {
  private state: TimerState;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private callbacks: Set<TimerCallback> = new Set();
  private tickInterval: number;

  constructor(scenarioId: string, timeLimitMinutes: number, tickInterval: number = 1000) {
    this.tickInterval = tickInterval;
    this.state = {
      scenarioId,
      totalSeconds: timeLimitMinutes * 60,
      remainingSeconds: timeLimitMinutes * 60,
      isRunning: false,
      isPaused: false,
      isExpired: false,
      totalPausedTime: 0,
    };
  }

  /**
   * 启动计时器
   */
  start(): void {
    if (this.state.isRunning) {
      return;
    }

    this.state.isRunning = true;
    this.state.isPaused = false;
    this.state.startedAt = Date.now();
    this.state.pausedAt = undefined;

    this.emitEvent('start');
    this.startTicking();
  }

  /**
   * 暂停计时器
   */
  pause(): void {
    if (!this.state.isRunning || this.state.isPaused) {
      return;
    }

    this.stopTicking();
    this.state.isPaused = true;
    this.state.pausedAt = Date.now();

    this.emitEvent('pause');
  }

  /**
   * 恢复计时器
   */
  resume(): void {
    if (!this.state.isPaused) {
      return;
    }

    if (this.state.pausedAt) {
      this.state.totalPausedTime += Date.now() - this.state.pausedAt;
    }

    this.state.isPaused = false;
    this.state.pausedAt = undefined;

    this.emitEvent('resume');
    this.startTicking();
  }

  /**
   * 停止计时器
   */
  stop(): void {
    this.stopTicking();
    this.state.isRunning = false;
    this.state.isPaused = false;
  }

  /**
   * 重置计时器
   */
  reset(): void {
    this.stopTicking();
    this.state = {
      scenarioId: this.state.scenarioId,
      totalSeconds: this.state.totalSeconds,
      remainingSeconds: this.state.totalSeconds,
      isRunning: false,
      isPaused: false,
      isExpired: false,
      totalPausedTime: 0,
    };
  }

  /**
   * 获取当前状态
   */
  getState(): Readonly<TimerState> {
    return { ...this.state };
  }

  /**
   * 获取当前剩余时间（秒）
   */
  getRemainingSeconds(): number {
    return this.state.remainingSeconds;
  }

  /**
   * 获取当前状态
   */
  getIsRunning(): boolean {
    return this.state.isRunning;
  }

  getIsPaused(): boolean {
    return this.state.isPaused;
  }

  getIsExpired(): boolean {
    return this.state.isExpired;
  }

  /**
   * 注册事件回调
   */
  on(callback: TimerCallback): void {
    this.callbacks.add(callback);
  }

  /**
   * 注销事件回调
   */
  off(callback: TimerCallback): void {
    this.callbacks.delete(callback);
  }

  /**
   * 计算实际用时（分钟）
   */
  getActualTimeSpent(): number {
    if (!this.state.startedAt) {
      return 0;
    }

    const now = this.state.isExpired
      ? this.state.startedAt + this.state.totalSeconds * 1000
      : Date.now();

    const totalElapsed = now - this.state.startedAt;
    return Math.max(0, (totalElapsed - this.state.totalPausedTime) / 60000);
  }

  private startTicking(): void {
    if (this.intervalId !== null) {
      return;
    }

    this.intervalId = setInterval(() => {
      this.tick();
    }, this.tickInterval);
  }

  private stopTicking(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private tick(): void {
    if (this.state.isPaused || !this.state.isRunning) {
      return;
    }

    this.state.remainingSeconds = Math.max(0, this.state.remainingSeconds - 1);

    this.emitEvent('tick');

    if (this.state.remainingSeconds <= 0) {
      this.state.isExpired = true;
      this.state.isRunning = false;
      this.stopTicking();
      this.emitEvent('expire');
    }
  }

  private emitEvent(type: TimerEventType): void {
    const event: TimerEvent = {
      type,
      state: this.getState(),
      timestamp: Date.now(),
    };

    for (const callback of this.callbacks) {
      try {
        callback(event);
      } catch (error) {
        console.error('Timer callback error:', error);
      }
    }
  }
}

/**
 * 时间格式化工具（mm:ss 格式）
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * 格式化时间（包含小时）
 */
export function formatTimeWithHours(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return formatTime(totalSeconds);
}

/**
 * 解析时间字符串为秒数
 */
export function parseTime(timeStr: string): number {
  const parts = timeStr.split(':').map(Number);

  if (parts.length === 3) {
    const [hours, mins, secs] = parts;
    return hours * 3600 + mins * 60 + secs;
  } else if (parts.length === 2) {
    const [mins, secs] = parts;
    return mins * 60 + secs;
  }

  return 0;
}

/**
 * 计算进度百分比
 */
export function calculateProgress(remainingSeconds: number, totalSeconds: number): number {
  if (totalSeconds <= 0) {
    return 100;
  }
  const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;
  return Math.min(100, Math.max(0, progress));
}

/**
 * 检查是否需要警告（时间低于阈值）
 */
export function shouldWarn(remainingSeconds: number, totalSeconds: number, warnThreshold: number = 0.2): boolean {
  if (totalSeconds <= 0) {
    return false;
  }
  return remainingSeconds / totalSeconds < warnThreshold;
}

/**
 * 创建计时器实例的工厂函数
 */
export function createTimer(scenarioId: string, timeLimitMinutes: number): CountdownTimer {
  return new CountdownTimer(scenarioId, timeLimitMinutes);
}