import type { DeficiencyItem } from '../types';

interface DeficiencyListProps {
  /** 备战不足清单项 */
  deficiencyItems: DeficiencyItem[];
}

/** 获取优先级标签 */
function getPriorityLabel(priority: number): { text: string; color: string; bgColor: string } {
  if (priority <= 1) return { text: '紧急', color: '#ff4d4f', bgColor: '#fff2f0' };
  if (priority <= 2) return { text: '重要', color: '#faad14', bgColor: '#fffbe6' };
  if (priority <= 3) return { text: '一般', color: '#1890ff', bgColor: '#e6f7ff' };
  return { text: '可选', color: '#999', bgColor: '#f5f5f5' };
}

/** 获取严重程度颜色 */
function getSeverityColor(severity: number): string {
  if (severity >= 4) return '#ff4d4f';
  if (severity >= 3) return '#faad14';
  if (severity >= 2) return '#1890ff';
  return '#52c41a';
}

/**
 * 备战不足清单组件
 * 按优先级展示遗漏项
 */
export function DeficiencyList({ deficiencyItems }: DeficiencyListProps) {
  // 按优先级排序
  const sortedItems = [...deficiencyItems].sort((a, b) => a.priority - b.priority);

  // 按优先级分组
  const urgentItems = sortedItems.filter(item => item.priority <= 1);
  const importantItems = sortedItems.filter(item => item.priority === 2);
  const normalItems = sortedItems.filter(item => item.priority === 3);
  const optionalItems = sortedItems.filter(item => item.priority > 3);

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    }}>
      <h3 style={{
        margin: '0 0 16px 0',
        fontSize: '16px',
        fontWeight: 600,
        color: '#1a1a2e',
      }}>
        备战不足清单
        <span style={{
          marginLeft: '8px',
          fontSize: '13px',
          fontWeight: 400,
          color: '#999',
        }}>
          ({deficiencyItems.length} 项待改进)
        </span>
      </h3>

      {/* 紧急项目 */}
      {urgentItems.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#ff4d4f',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            ⚠️ 紧急改进项
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {urgentItems.map((item, index) => {
              const priority = getPriorityLabel(item.priority);
              return (
                <div
                  key={`${item.ruleId}-${index}`}
                  style={{
                    padding: '12px',
                    background: '#fff2f0',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${getSeverityColor(item.severity)}`,
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '8px',
                  }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#1a1a2e',
                    }}>
                      {item.ruleName}
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      background: priority.bgColor,
                      color: priority.color,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}>
                      {priority.text}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px' }}>
                    遗漏项：{item.missedItem.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#999',
                    fontStyle: 'italic',
                  }}>
                    原因：{item.reason}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 重要项目 */}
      {importantItems.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#faad14',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            📋 重要改进项
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {importantItems.map((item, index) => {
              const priority = getPriorityLabel(item.priority);
              return (
                <div
                  key={`${item.ruleId}-${index}`}
                  style={{
                    padding: '12px',
                    background: '#fffbe6',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${getSeverityColor(item.severity)}`,
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '8px',
                  }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#1a1a2e',
                    }}>
                      {item.ruleName}
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      background: priority.bgColor,
                      color: priority.color,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}>
                      {priority.text}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px' }}>
                    遗漏项：{item.missedItem.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: '#999',
                    fontStyle: 'italic',
                  }}>
                    原因：{item.reason}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 一般项目 */}
      {normalItems.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#1890ff',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            📝 一般改进项
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {normalItems.map((item, index) => {
              const priority = getPriorityLabel(item.priority);
              return (
                <div
                  key={`${item.ruleId}-${index}`}
                  style={{
                    padding: '12px',
                    background: '#e6f7ff',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${getSeverityColor(item.severity)}`,
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '8px',
                  }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#1a1a2e',
                    }}>
                      {item.ruleName}
                    </div>
                    <span style={{
                      padding: '2px 8px',
                      background: priority.bgColor,
                      color: priority.color,
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}>
                      {priority.text}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#666', marginBottom: '6px' }}>
                    遗漏项：{item.missedItem.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 可选项目 */}
      {optionalItems.length > 0 && (
        <div>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#999',
            marginBottom: '8px',
            textTransform: 'uppercase',
          }}>
            💡 可选优化项
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {optionalItems.map((item, index) => (
              <div
                key={`${item.ruleId}-${index}`}
                style={{
                  padding: '10px 12px',
                  background: '#f5f5f5',
                  borderRadius: '6px',
                  fontSize: '13px',
                  color: '#666',
                }}
              >
                {item.missedItem.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 空状态 */}
      {deficiencyItems.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#52c41a',
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
          <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>
            太棒了！
          </div>
          <div style={{ fontSize: '14px', color: '#999' }}>
            所有准备项均已完成，无需改进
          </div>
        </div>
      )}
    </div>
  );
}

export default DeficiencyList;