interface StatusBarProps {
  /** 当前得分 */
  score: number;
  /** 剩余时间（秒） */
  remainingSeconds: number;
  /** 总时间（秒） */
  totalSeconds: number;
  /** 已完成数量 */
  completedCount: number;
  /** 总数量 */
  totalCount: number;
  /** 游戏状态 */
  gameState: 'idle' | 'ready' | 'playing' | 'paused' | 'completed';
}

/**
 * 状态栏组件
 * 显示当前得分、剩余时间、进度摘要
 */
export function StatusBar({
  score,
  remainingSeconds,
  totalSeconds,
  completedCount,
  totalCount,
  gameState,
}: StatusBarProps) {
  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 获取状态显示
  const getStateDisplay = (): { text: string; color: string } => {
    switch (gameState) {
      case 'idle':
        return { text: '等待开始', color: '#999' };
      case 'ready':
        return { text: '准备就绪', color: '#1890ff' };
      case 'playing':
        return { text: '进行中', color: '#52c41a' };
      case 'paused':
        return { text: '已暂停', color: '#faad14' };
      case 'completed':
        return { text: '已完成', color: '#722ed1' };
      default:
        return { text: '未知', color: '#999' };
    }
  };

  // 计算时间进度
  const timeProgress = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  const isTimeWarning = timeProgress < 20;

  // 计算完成进度
  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const stateDisplay = getStateDisplay();

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 16px',
      background: '#fff',
      borderRadius: '10px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      marginBottom: '16px',
    }}>
      {/* 状态标签 */}
      <div style={{
        padding: '6px 14px',
        background: stateDisplay.color,
        color: '#fff',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 600,
      }}>
        {stateDisplay.text}
      </div>

      {/* 中间区域：进度 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        flex: 1,
        justifyContent: 'center',
      }}>
        {/* 完成进度 */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#999', marginBottom: '2px' }}>完成进度</div>
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#333' }}>
            {completedCount}/{totalCount}
            <span style={{ fontSize: '12px', color: '#999', fontWeight: 400 }}>
              ({completionPercent}%)
            </span>
          </div>
        </div>

        {/* 分隔线 */}
        <div style={{ width: '1px', height: '30px', background: '#e8e8e8' }} />

        {/* 时间 */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#999', marginBottom: '2px' }}>剩余时间</div>
          <div style={{
            fontSize: '16px',
            fontWeight: 600,
            color: isTimeWarning ? '#ff4d4f' : '#333',
          }}>
            {formatTime(remainingSeconds)}
          </div>
        </div>
      </div>

      {/* 得分 */}
      <div style={{
        textAlign: 'right',
        minWidth: '80px',
      }}>
        <div style={{ fontSize: '11px', color: '#999', marginBottom: '2px' }}>当前得分</div>
        <div style={{
          fontSize: '24px',
          fontWeight: 700,
          color: score > 0 ? '#1890ff' : '#d9d9d9',
        }}>
          {score}
        </div>
      </div>
    </div>
  );
}

export default StatusBar;