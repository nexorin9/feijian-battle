interface Recommendation {
  /** 建议行动 */
  action: string;
  /** 优先级 */
  priority: number;
  /** 原因 */
  reason?: string;
}

interface RecommendationPanelProps {
  /** 建议列表 */
  recommendations: Recommendation[];
  /** 总体建议 */
  overallRecommendation: string;
}

/** 获取优先级图标 */
function getPriorityIcon(priority: number): string {
  if (priority <= 1) return '🔴';
  if (priority <= 2) return '🟡';
  if (priority <= 3) return '🔵';
  return '⚪';
}

/**
 * 推荐行动面板组件
 * 展示建议行动和总体建议
 */
export function RecommendationPanel({
  recommendations,
  overallRecommendation,
}: RecommendationPanelProps) {
  // 按优先级排序
  const sortedRecommendations = [...recommendations].sort((a, b) => a.priority - b.priority);

  // 只显示前5条最重要的建议
  const topRecommendations = sortedRecommendations.slice(0, 5);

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
        改进建议
      </h3>

      {/* 建议列表 */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginBottom: '16px',
      }}>
        {topRecommendations.map((rec, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '8px',
            }}
          >
            <span style={{ fontSize: '14px', flexShrink: 0 }}>
              {getPriorityIcon(rec.priority)}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '13px',
                fontWeight: 500,
                color: '#333',
                lineHeight: 1.4,
              }}>
                {rec.action}
              </div>
              {rec.reason && (
                <div style={{
                  fontSize: '11px',
                  color: '#999',
                  marginTop: '4px',
                }}>
                  {rec.reason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 分隔线 */}
      <div style={{
        height: '1px',
        background: '#e8e8e8',
        margin: '16px 0',
      }} />

      {/* 总体建议 */}
      <div>
        <div style={{
          fontSize: '12px',
          fontWeight: 600,
          color: '#667eea',
          marginBottom: '8px',
        }}>
          💡 总体改进方向
        </div>
        <div style={{
          fontSize: '13px',
          color: '#666',
          lineHeight: 1.6,
        }}>
          {overallRecommendation}
        </div>
      </div>
    </div>
  );
}

export default RecommendationPanel;