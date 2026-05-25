import type { PreparationItem } from '../types';

interface PreparationPanelProps {
  /** 准备项列表 */
  items: PreparationItem[];
  /** 已完成的准备项ID集合 */
  completedIds: Set<string>;
  /** 变更回调 */
  onToggle: (itemId: string, completed: boolean) => void;
  /** 是否禁用（游戏未开始或已结束） */
  disabled?: boolean;
}

/**
 * 准备项勾选面板
 * 展示所有准备项，支持勾选并显示实时完整度
 */
export function PreparationPanel({
  items,
  completedIds,
  onToggle,
  disabled = false,
}: PreparationPanelProps) {
  // 计算完整度
  const totalCount = items.length;
  const completedCount = items.filter(item => completedIds.has(item.id)).length;
  const completenessPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    }}>
      {/* 头部 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>材料准备清单</h3>
        <span style={{
          background: completenessPercent === 100 ? '#52c41a' : '#1890ff',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 500,
        }}>
          {completedCount}/{totalCount}
        </span>
      </div>

      {/* 完整度进度条 */}
      <div style={{
        background: '#f0f0f0',
        borderRadius: '6px',
        height: '8px',
        marginBottom: '16px',
        overflow: 'hidden',
      }}>
        <div style={{
          background: completenessPercent === 100 ? '#52c41a' : '#1890ff',
          height: '100%',
          width: `${completenessPercent}%`,
          transition: 'width 0.3s ease',
        }} />
      </div>

      {/* 准备项列表 */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxHeight: '300px',
        overflowY: 'auto',
      }}>
        {items.map((item) => {
          const isCompleted = completedIds.has(item.id);
          return (
            <label
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                padding: '12px',
                background: isCompleted ? '#f6ffed' : '#fafafa',
                border: `1px solid ${isCompleted ? '#b7eb8f' : '#d9d9d9'}`,
                borderRadius: '8px',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.6 : 1,
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={(e) => !disabled && onToggle(item.id, e.target.checked)}
                disabled={disabled}
                style={{
                  width: '18px',
                  height: '18px',
                  marginRight: '12px',
                  marginTop: '2px',
                  accentColor: '#52c41a',
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{
                  fontWeight: 500,
                  fontSize: '14px',
                  color: isCompleted ? '#52c41a' : '#333',
                  marginBottom: '4px',
                }}>
                  {item.name}
                  {item.required && (
                    <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#666', lineHeight: 1.4 }}>
                  {item.description}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#999',
                  marginTop: '6px',
                }}>
                  建议完成时长：{item.suggestedTime} 分钟
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {/* 空状态 */}
      {items.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#999',
        }}>
          暂无准备项
        </div>
      )}
    </div>
  );
}

export default PreparationPanel;