import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * 游戏状态枚举
 */
export type GameStatus = 'idle' | 'ready' | 'playing' | 'paused' | 'completed';

/**
 * 游戏状态 Hook 配置
 */
export interface UseGameStateConfig {
  initialStatus?: GameStatus;
  onStatusChange?: (status: GameStatus) => void;
}

/**
 * 游戏状态管理 Hook
 * 管理游戏的初始化、进行中、暂停、超时、结束等状态转换
 */
export function useGameState(config: UseGameStateConfig = {}) {
  const { initialStatus = 'idle', onStatusChange } = config;
  const [status, setStatus] = useState<GameStatus>(initialStatus);
  const previousStatus = useRef<GameStatus>(initialStatus);

  // 状态变化时的回调
  useEffect(() => {
    if (status !== previousStatus.current) {
      onStatusChange?.(status);
      previousStatus.current = status;
    }
  }, [status, onStatusChange]);

  // 开始游戏
  const start = useCallback(() => {
    setStatus('playing');
  }, []);

  // 暂停游戏
  const pause = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'playing') return 'paused';
      return prev;
    });
  }, []);

  // 继续游戏
  const resume = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // 暂停/继续切换
  const togglePause = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // 超时
  const expire = useCallback(() => {
    setStatus('completed');
  }, []);

  // 提交/完成
  const complete = useCallback(() => {
    setStatus('completed');
  }, []);

  // 重置
  const reset = useCallback(() => {
    setStatus('idle');
  }, []);

  // 就绪（准备好开始）
  const ready = useCallback(() => {
    setStatus('ready');
  }, []);

  // 是否正在进行中
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isCompleted = status === 'completed';
  const isIdle = status === 'idle';

  // 状态转换是否有效
  const canStart = status === 'idle' || status === 'ready';
  const canPause = status === 'playing';
  const canResume = status === 'paused';
  const canSubmit = status === 'playing' || status === 'paused';

  return {
    status,
    start,
    pause,
    resume,
    togglePause,
    expire,
    complete,
    reset,
    ready,
    isPlaying,
    isPaused,
    isCompleted,
    isIdle,
    canStart,
    canPause,
    canResume,
    canSubmit,
  };
}

/**
 * 计时器 Hook
 * 管理倒计时逻辑，支持开始、暂停、继续
 */
export interface UseTimerConfig {
  initialSeconds?: number;
  onTick?: (remaining: number) => void;
  onExpire?: () => void;
  autoStart?: boolean;
}

export function useTimer(config: UseTimerConfig = {}) {
  const {
    initialSeconds = 300,
    onTick,
    onExpire,
    autoStart = false,
  } = config;

  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const onExpireRef = useRef(onExpire);

  // 更新 onExpire 引用
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // 计时器逻辑
  useEffect(() => {
    if (!isRunning || isPaused) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          onExpireRef.current?.();
          return 0;
        }
        onTick?.(prev - 1);
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, isPaused, onTick]);

  // 开始
  const start = useCallback((seconds?: number) => {
    if (seconds !== undefined) {
      setRemainingSeconds(seconds);
    }
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  // 暂停
  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  // 继续
  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  // 暂停/继续切换
  const toggle = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  // 重置
  const reset = useCallback((seconds?: number) => {
    setIsRunning(false);
    setIsPaused(false);
    setRemainingSeconds(seconds ?? initialSeconds);
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [initialSeconds]);

  // 停止
  const stop = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // 格式化时间 (mm:ss)
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const formattedTime = formatTime(remainingSeconds);
  const isExpired = remainingSeconds === 0;

  return {
    remainingSeconds,
    formattedTime,
    isRunning,
    isPaused,
    isExpired,
    start,
    pause,
    resume,
    toggle,
    reset,
    stop,
    formatTime,
  };
}

/**
 * 评分 Hook
 * 实时计算得分
 */
export interface UseScoringConfig {
  timeLimit: number;
  totalItems: number;
  onScoreChange?: (score: { completeness: number; timeliness: number; total: number }) => void;
}

export function useScoring(config: UseScoringConfig) {
  const { timeLimit, totalItems, onScoreChange } = config;
  const [completedCount, setCompletedCount] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 计算完整度得分
  const completenessScore = totalItems > 0
    ? Math.round((completedCount / totalItems) * 100)
    : 0;

  // 计算时效性得分
  const timelinessScore = isSubmitted
    ? Math.max(0, Math.round(((timeLimit - timeSpent) / timeLimit) * 100))
    : Math.max(0, Math.round(((timeLimit - timeSpent) / timeLimit) * 100));

  // 综合得分
  const totalScore = Math.round(completenessScore * 0.6 + timelinessScore * 0.4);

  // 更新完成数量
  const setCompleted = useCallback((count: number) => {
    setCompletedCount(count);
    const score = {
      completeness: completenessScore,
      timeliness: timelinessScore,
      total: totalScore,
    };
    // 使用 setTimeout 避免在更新状态时立即调用回调
    setTimeout(() => onScoreChange?.(score), 0);
  }, [completenessScore, timelinessScore, totalScore, onScoreChange]);

  // 标记完成
  const submit = useCallback(() => {
    setIsSubmitted(true);
  }, []);

  // 重置
  const reset = useCallback(() => {
    setCompletedCount(0);
    setTimeSpent(0);
    setIsSubmitted(false);
  }, []);

  // 更新时间
  const addTimeSpent = useCallback((seconds: number) => {
    setTimeSpent((prev) => prev + seconds);
  }, []);

  return {
    completedCount,
    completenessScore,
    timelinessScore,
    totalScore,
    isSubmitted,
    setCompleted,
    submit,
    reset,
    addTimeSpent,
  };
}

/**
 * 场景数据 Hook
 * 加载和管理场景数据
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface UseScenarioConfig {
  onScenarioLoaded?: (scenario: any) => void;
  onError?: (error: Error) => void;
}

export function useScenario(config: UseScenarioConfig = {}) {
  const { onScenarioLoaded, onError } = config;
  const [scenario, setScenario] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const scenarioRef = useRef(onScenarioLoaded);

  useEffect(() => {
    scenarioRef.current = onScenarioLoaded;
  }, [onScenarioLoaded]);

  // 加载场景
  const loadScenario = useCallback(async (scenarioId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { fetchScenario } = await import('../services/api');
      const data = await fetchScenario(scenarioId);
      setScenario(data);
      scenarioRef.current?.(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load scenario');
      setError(error);
      onError?.(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // 加载新场景
  const loadNewScenario = useCallback(async (difficulty?: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const { fetchNewScenario } = await import('../services/api');
      const data = await fetchNewScenario(difficulty);
      setScenario(data);
      scenarioRef.current?.(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load new scenario');
      setError(error);
      onError?.(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  // 清除场景
  const clearScenario = useCallback(() => {
    setScenario(null);
    setError(null);
  }, []);

  return {
    scenario,
    isLoading,
    error,
    loadScenario,
    loadNewScenario,
    clearScenario,
  };
}

// Export useSound from separate file
export { useSound, type UseSoundConfig, type SoundType } from './useSound';