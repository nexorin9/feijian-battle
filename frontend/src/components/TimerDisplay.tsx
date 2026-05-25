interface TimerDisplayProps {
  /** 剩余时间（秒） */
  remainingSeconds: number;
  /** 总时间（秒） */
  totalSeconds: number;
  /** 是否暂停 */
  isPaused?: boolean;
  /** 是否超时 */
  isExpired?: boolean;
}

/**
 * 计时器显示组件
 * 显示倒计时时间和进度条
 */
export function TimerDisplay({
  remainingSeconds,
  totalSeconds,
  isPaused = false,
  isExpired = false,
}: TimerDisplayProps) {
  // 计算进度百分比
  const progress = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;

  // 格式化时间 (mm:ss)
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 判断警告状态（剩余时间少于20%）
  const isWarning = progress < 20 && progress > 0;

  // 确定颜色
  const getColor = (): string => {
    if (isExpired) return '#ff4d4f';
    if (isPaused) return '#faad14';
    if (isWarning) return '#ff4d4f';
    if (progress < 50) return '#faad14';
    return '#52c41a';
  };

  // 计时器容器类名
  const timerClassName = `timer-container ${isWarning && !isPaused ? 'countdown-warning' : ''}`;

  return (
    <div className={timerClassName} style={{
      background: '#1a1a2e',
      borderRadius: '12px',
      padding: '20px',
      color: '#fff',
      transition: 'all 0.3s ease',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '16px',
      }}>
        <div style={{
          fontSize: '48px',
          fontWeight: 700,
          fontFamily: 'Monaco, Consolas, monospace',
          color: getColor(),
          textShadow: isWarning || isExpired ? '0 0 20px rgba(255,77,79,0.5)' : 'none',
          animation: isWarning && !isPaused ? 'pulse 1s ease-in-out infinite' : 'none',
        }}>
          {formatTime(remainingSeconds)}
        </div>
        {isPaused && (
          <div style={{
            fontSize: '12px',
            color: '#faad14',
            marginTop: '4px',
          }}>
            已暂停
          </div>
        )}
        {isExpired && (
          <div style={{
            fontSize: '12px',
            color: '#ff4d4f',
            marginTop: '4px',
          }}>
            时间到！
          </div>
        )}
      </div>

      {/* 进度条 */}
      <div style={{
        background: '#2d2d44',
        borderRadius: '8px',
        height: '12px',
        overflow: 'hidden',
      }}>
        <div style={{
          background: getColor(),
          height: '100%',
          width: `${Math.max(0, Math.min(100, progress))}%`,
          borderRadius: '8px',
          transition: 'width 0.3s ease, background 0.3s ease',
        }} />
      </div>

      {/* 时间提示 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '8px',
        fontSize: '12px',
        color: '#999',
      }}>
        <span>剩余 {Math.max(0, remainingSeconds)} 秒</span>
        <span>总计 {totalSeconds} 秒</span>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default TimerDisplay;