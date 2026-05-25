import { useState, useEffect, useCallback, useRef } from 'react';
import { ScenarioCard } from '../components/ScenarioCard';
import { TimerDisplay } from '../components/TimerDisplay';
import { PreparationPanel } from '../components/PreparationPanel';
import { StatusBar } from '../components/StatusBar';
import { GameControls } from '../components/GameControls';
import { useSound } from '../hooks';
import { Difficulty } from '../types';
import type { InspectionScenario, PreparationItem } from '../types';

// 模拟数据 - 实际项目中会从API获取
const mockScenario: InspectionScenario = {
  id: 'scenario-001',
  name: '住院费用专项检查',
  description: '本次飞行检查重点关注住院期间费用规范性，包括收费明细、诊疗项目计费、药品使用等关键环节。',
  difficulty: Difficulty.MEDIUM,
  timeLimit: 10,
  applicableDepartments: ['内科', '外科', '儿科'],
  createdAt: new Date(),
  rules: [],
};

const mockPreparationItems: PreparationItem[] = [
  {
    id: 'item-1',
    name: '住院患者费用清单',
    description: '近3个月住院患者完整费用明细账',
    required: true,
    suggestedTime: 2,
  },
  {
    id: 'item-2',
    name: '医嘱执行记录',
    description: '核对医嘱与实际计费一致性',
    required: true,
    suggestedTime: 3,
  },
  {
    id: 'item-3',
    name: '药品库存明细',
    description: '药房库存与销售记录对照表',
    required: true,
    suggestedTime: 2,
  },
  {
    id: 'item-4',
    name: '诊疗项目申报清单',
    description: '已申报诊疗项目与实际执行对照',
    required: true,
    suggestedTime: 2,
  },
  {
    id: 'item-5',
    name: '耗材领用记录',
    description: '高值耗材追溯记录及审批文件',
    required: false,
    suggestedTime: 1,
  },
  {
    id: 'item-6',
    name: '物价收费手册',
    description: '最新版医疗服务价格手册',
    required: true,
    suggestedTime: 1,
  },
];

/** 游戏主界面 */
export function GamePage() {
  // 音效
  const { playWarning, playTimeout, playScore, playComplete, playStart, playClick } = useSound({ enabled: true, volume: 0.5 });

  // 状态
  const [gameState, setGameState] = useState<'idle' | 'ready' | 'playing' | 'paused' | 'completed'>('idle');
  const [scenario] = useState<InspectionScenario>(mockScenario);
  const [preparationItems] = useState<PreparationItem[]>(mockPreparationItems);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [remainingSeconds, setRemainingSeconds] = useState(mockScenario.timeLimit * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);

  const totalSeconds = mockScenario.timeLimit * 60;

  // 跟踪是否已经播放过警告/超时音效（避免重复播放）
  const warningPlayedRef = useRef(false);
  const timeoutPlayedRef = useRef(false);
  const lastScoreRef = useRef(0);

  // 计时器逻辑
  useEffect(() => {
    if (gameState !== 'playing' || isPaused) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setGameState('completed');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, isPaused]);

  // 警告音效逻辑（剩余时间少于20%时）
  useEffect(() => {
    if (gameState !== 'playing' || isPaused) return;
    const progress = remainingSeconds / totalSeconds;
    if (progress < 0.2 && progress > 0 && !warningPlayedRef.current) {
      playWarning();
      warningPlayedRef.current = true;
    }
  }, [remainingSeconds, gameState, isPaused, totalSeconds, playWarning]);

  // 超时音效逻辑
  useEffect(() => {
    if (gameState === 'completed' && remainingSeconds === 0 && !timeoutPlayedRef.current) {
      playTimeout();
      timeoutPlayedRef.current = true;
    }
  }, [gameState, remainingSeconds, playTimeout]);

  // 计算实时得分
  useEffect(() => {
    if (gameState !== 'playing' && gameState !== 'completed') {
      setCurrentScore(0);
      return;
    }

    const totalCount = preparationItems.length;
    const completedCount = completedIds.size;
    const completenessScore = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // 时效性得分估算
    const timeProgress = remainingSeconds / totalSeconds;
    const timelinessScore = Math.round(timeProgress * 100);

    // 综合得分
    const newScore = Math.round(completenessScore * 0.6 + timelinessScore * 0.4);
    setCurrentScore(newScore);

    // 得分上升时播放音效
    if (newScore > lastScoreRef.current && lastScoreRef.current > 0) {
      playScore();
    }
    lastScoreRef.current = newScore;
  }, [completedIds, remainingSeconds, gameState, preparationItems.length, totalSeconds, playScore]);

  // 开始游戏
  const handleStart = useCallback(() => {
    playStart();
    // 重置音效标志
    warningPlayedRef.current = false;
    timeoutPlayedRef.current = false;
    lastScoreRef.current = 0;
    setGameState('playing');
    setRemainingSeconds(totalSeconds);
    setCompletedIds(new Set());
    setIsPaused(false);
  }, [totalSeconds, playStart]);

  // 暂停/继续
  const handlePauseResume = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  // 提交
  const handleSubmit = useCallback(() => {
    playComplete();
    setGameState('completed');
  }, [playComplete]);

  // 重置
  const handleReset = useCallback(() => {
    setGameState('idle');
    setRemainingSeconds(totalSeconds);
    setCompletedIds(new Set());
    setIsPaused(false);
    setCurrentScore(0);
  }, [totalSeconds]);

  // 切换准备项
  const handleToggleItem = useCallback((itemId: string, completed: boolean) => {
    playClick();
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (completed) {
        next.add(itemId);
      } else {
        next.delete(itemId);
      }
      return next;
    });
  }, [playClick]);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f0f2f5',
      padding: '20px',
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* 标题 */}
        <div style={{
          textAlign: 'center',
          marginBottom: '24px',
        }}>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 700,
            color: '#1a1a2e',
            margin: '0 0 8px 0',
          }}>
            飞检备战擂
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#666',
            margin: 0,
          }}>
            医保飞行检查规则演练沙盘
          </p>
        </div>

        {/* 状态栏 */}
        <StatusBar
          score={currentScore}
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          completedCount={completedIds.size}
          totalCount={preparationItems.length}
          gameState={gameState}
        />

        {/* 场景卡片 */}
        <div style={{ marginBottom: '16px' }}>
          <ScenarioCard
            name={scenario.name}
            description={scenario.description}
            difficulty={scenario.difficulty}
            departments={scenario.applicableDepartments}
            timeLimit={scenario.timeLimit}
            ruleCount={scenario.rules.length || 6}
          />
        </div>

        {/* 计时器 */}
        <div style={{ marginBottom: '16px' }}>
          <TimerDisplay
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            isPaused={isPaused}
            isExpired={gameState === 'completed' && remainingSeconds === 0}
          />
        </div>

        {/* 准备项面板 */}
        <div style={{ marginBottom: '16px' }}>
          <PreparationPanel
            items={preparationItems}
            completedIds={completedIds}
            onToggle={handleToggleItem}
            disabled={gameState !== 'playing'}
          />
        </div>

        {/* 游戏控制组件 */}
        <GameControls
          gameState={gameState}
          isPaused={isPaused}
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          completedCount={completedIds.size}
          totalCount={preparationItems.length}
          isExpired={gameState === 'completed' && remainingSeconds === 0}
          onStart={handleStart}
          onPauseResume={handlePauseResume}
          onSubmit={handleSubmit}
          onReset={handleReset}
        />
      </div>
    </div>
  );
}

export default GamePage;