import React, { useState, useEffect, useCallback } from 'react';

interface GameControlsProps {
  /** 当前游戏状态 */
  gameState: 'idle' | 'ready' | 'playing' | 'paused' | 'completed';
  /** 是否暂停 */
  isPaused: boolean;
  /** 剩余时间（秒） */
  remainingSeconds: number;
  /** 总时间（秒） */
  totalSeconds: number;
  /** 已完成数量 */
  completedCount: number;
  /** 总数量 */
  totalCount: number;
  /** 计时器是否超时 */
  isExpired?: boolean;
  /** 开始游戏回调 */
  onStart: () => void;
  /** 暂停/继续回调 */
  onPauseResume: () => void;
  /** 提交准备回调 */
  onSubmit: () => void;
  /** 重置回调 */
  onReset: () => void;
}

/**
 * 游戏控制组件
 * 包含开始/暂停/提交按钮、确认对话框、超时弹窗、计时警告
 */
export function GameControls({
  gameState,
  isPaused,
  remainingSeconds,
  totalSeconds,
  completedCount,
  totalCount,
  isExpired = false,
  onStart,
  onPauseResume,
  onSubmit,
  onReset,
}: GameControlsProps) {
  // 确认对话框状态
  const [showConfirm, setShowConfirm] = useState(false);
  // 超时/结束弹窗状态
  const [showGameOver, setShowGameOver] = useState(false);
  // 上一次游戏状态（用于检测状态变化）
  const [prevGameState, setPrevGameState] = useState(gameState);

  // 检测游戏结束（状态变为 completed 且不是主动提交）
  useEffect(() => {
    if (prevGameState === 'playing' && gameState === 'completed') {
      setShowGameOver(true);
    }
    setPrevGameState(gameState);
  }, [gameState, prevGameState]);

  // 自动提交逻辑（超时触发）
  useEffect(() => {
    if (remainingSeconds === 0 && gameState === 'playing') {
      onSubmit();
    }
  }, [remainingSeconds, gameState, onSubmit]);

  // 倒计时警告（时间 < 20% 时触发）
  const timeProgress = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
  const isWarning = timeProgress < 20 && timeProgress > 0 && gameState === 'playing' && !isPaused;

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 打开确认对话框
  const handleOpenConfirm = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setShowConfirm(true);
  }, []);

  // 关闭确认对话框
  const handleCloseConfirm = useCallback(() => {
    setShowConfirm(false);
  }, []);

  // 确认提交
  const handleConfirmSubmit = useCallback(() => {
    setShowConfirm(false);
    onSubmit();
  }, [onSubmit]);

  // 重新开始（从弹窗）
  const handleRestartFromModal = useCallback(() => {
    setShowGameOver(false);
    onReset();
  }, [onReset]);

  return (
    <>
      {/* 倒计时警告（时间 < 20%） */}
      {isWarning && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: 'rgba(255, 77, 79, 0.95)',
          color: '#fff',
          textAlign: 'center',
          padding: '8px',
          fontSize: '14px',
          fontWeight: 600,
          zIndex: 1000,
          animation: 'blink 0.5s ease-in-out infinite',
        }}>
          ⚠️ 时间不足 20%，请尽快提交！
        </div>
      )}

      {/* 控制按钮区域 */}
      <div style={{
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: '16px',
      }}>
        {/* 空闲状态：显示开始按钮 */}
        {gameState === 'idle' && (
          <button
            onClick={onStart}
            style={{
              padding: '14px 40px',
              fontSize: '16px',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(102,126,234,0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(102,126,234,0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(102,126,234,0.4)';
            }}
          >
            开始演练
          </button>
        )}

        {/* 进行中状态：显示暂停/继续、提交按钮 */}
        {gameState === 'playing' && (
          <>
            <button
              onClick={onPauseResume}
              style={{
                padding: '12px 28px',
                fontSize: '14px',
                fontWeight: 600,
                background: isPaused ? 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)' : 'linear-gradient(135deg, #faad14 0%, #ffc53d 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: isPaused ? '0 4px 12px rgba(82,196,26,0.3)' : '0 4px 12px rgba(250,173,20,0.3)',
                transition: 'all 0.2s',
              }}
            >
              {isPaused ? '▶ 继续' : '⏸ 暂停'}
            </button>
            <button
              onClick={handleOpenConfirm}
              style={{
                padding: '12px 28px',
                fontSize: '14px',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(24,144,255,0.3)',
                transition: 'all 0.2s',
              }}
            >
              提交准备
            </button>
          </>
        )}

        {/* 暂停状态：显示继续、提交按钮 */}
        {gameState === 'paused' && (
          <>
            <button
              onClick={onPauseResume}
              style={{
                padding: '12px 28px',
                fontSize: '14px',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(82,196,26,0.3)',
              }}
            >
              ▶ 继续
            </button>
            <button
              onClick={handleOpenConfirm}
              style={{
                padding: '12px 28px',
                fontSize: '14px',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(24,144,255,0.3)',
              }}
            >
              提交准备
            </button>
          </>
        )}

        {/* 完成/暂停状态：显示重新开始按钮 */}
        {(gameState === 'completed' || gameState === 'paused') && (
          <button
            onClick={onReset}
            style={{
              padding: '14px 40px',
              fontSize: '16px',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(114,46,209,0.4)',
              transition: 'all 0.2s',
            }}
          >
            重新开始
          </button>
        )}
      </div>

      {/* 底部说明文字 */}
      <div style={{
        textAlign: 'center',
        marginTop: '16px',
        fontSize: '12px',
        color: '#999',
      }}>
        {gameState === 'idle' && '点击"开始演练"启动计时器，在限定时间内完成材料准备'}
        {gameState === 'playing' && !isPaused && '准备过程中可随时暂停，进度自动保存'}
        {isPaused && '已暂停，点击"继续"恢复演练'}
        {gameState === 'completed' && '演练结束，请查看备战不足清单'}
      </div>

      {/* 确认提交对话框 */}
      {showConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001,
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          }}>
            <h3 style={{
              margin: '0 0 16px 0',
              fontSize: '18px',
              color: '#1a1a2e',
            }}>
              确认提交
            </h3>
            <p style={{
              margin: '0 0 20px 0',
              fontSize: '14px',
              color: '#666',
              lineHeight: 1.6,
            }}>
              您已完成 {completedCount}/{totalCount} 项准备，确认提交吗？
              {completedCount < totalCount && ' 尚有未完成的准备项。'}
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}>
              <button
                onClick={handleCloseConfirm}
                style={{
                  padding: '10px 20px',
                  fontSize: '14px',
                  background: '#f0f0f0',
                  color: '#666',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                取消
              </button>
              <button
                onClick={handleConfirmSubmit}
                style={{
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 超时/结束弹窗 */}
      {showGameOver && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001,
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '450px',
            width: '90%',
            boxShadow: '0 15px 50px rgba(0,0,0,0.3)',
            textAlign: 'center',
          }}>
            {/* 图标 */}
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: isExpired ? 'linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)' : 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              fontSize: '32px',
            }}>
              {isExpired ? '⏰' : '🏆'}
            </div>

            {/* 标题 */}
            <h2 style={{
              margin: '0 0 8px 0',
              fontSize: '22px',
              color: '#1a1a2e',
            }}>
              {isExpired ? '时间到！' : '演练完成'}
            </h2>

            {/* 描述 */}
            <p style={{
              margin: '0 0 24px 0',
              fontSize: '14px',
              color: '#666',
              lineHeight: 1.6,
            }}>
              {isExpired
                ? `剩余时间已耗尽，系统已自动提交您的准备结果。`
                : `您已完成本次演练。`
              }
              <br />
              完成度：{completedCount}/{totalCount} ({Math.round((completedCount / totalCount) * 100)}%)
            </p>

            {/* 时间信息 */}
            <div style={{
              background: '#f5f5f5',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '24px',
            }}>
              <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>
                用时
              </div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a2e' }}>
                {formatTime(totalSeconds - remainingSeconds)}
              </div>
            </div>

            {/* 按钮 */}
            <button
              onClick={handleRestartFromModal}
              style={{
                padding: '14px 40px',
                fontSize: '16px',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(114,46,209,0.4)',
              }}
            >
              查看结果 / 重新开始
            </button>
          </div>
        </div>
      )}

      {/* 闪烁动画样式 */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </>
  );
}

export default GameControls;