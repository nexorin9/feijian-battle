import type { ScoreResult } from '../types';

interface ScoreDisplayProps {
  /** 评分结果 */
  scoreResult: ScoreResult;
}

/**
 * 综合得分展示组件
 * 显示总分、完整度分、时效性分
 */
export function ScoreDisplay({ scoreResult }: ScoreDisplayProps) {
  // 确定总分评级
  const getGrade = (score: number): { text: string; color: string; bgColor: string } => {
    if (score >= 90) return { text: '优秀', color: '#52c41a', bgColor: '#f6ffed' };
    if (score >= 75) return { text: '良好', color: '#1890ff', bgColor: '#e6f7ff' };
    if (score >= 60) return { text: '及格', color: '#faad14', bgColor: '#fffbe6' };
    return { text: '需改进', color: '#ff4d4f', bgColor: '#fff2f0' };
  };

  const grade = getGrade(scoreResult.totalScore);

  return (
    <div style={{
      background: '#fff',
      borderRadius: '16px',
      padding: '24px',
      marginBottom: '20px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
      }}>
        {/* 总分 */}
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{
            fontSize: '14px',
            color: '#999',
            marginBottom: '8px',
          }}>
            综合得分
          </div>
          <div style={{
            fontSize: '64px',
            fontWeight: 700,
            color: grade.color,
            lineHeight: 1,
          }}>
            {scoreResult.totalScore}
          </div>
          <div style={{
            display: 'inline-block',
            marginTop: '8px',
            padding: '4px 16px',
            background: grade.bgColor,
            color: grade.color,
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
          }}>
            {grade.text}
          </div>
        </div>

        {/* 分隔线 */}
        <div style={{
          width: '1px',
          height: '80px',
          background: '#e8e8e8',
          margin: '0 20px',
        }} />

        {/* 双维度得分 */}
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
          }}>
            {/* 完整度 */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '13px',
                color: '#999',
                marginBottom: '8px',
              }}>
                完整度
              </div>
              <div style={{
                fontSize: '32px',
                fontWeight: 700,
                color: scoreResult.completenessScore >= 80 ? '#52c41a' :
                       scoreResult.completenessScore >= 60 ? '#faad14' : '#ff4d4f',
              }}>
                {scoreResult.completenessScore}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#666',
                marginTop: '4px',
              }}>
                {scoreResult.completedCount}/{scoreResult.totalCount} 项
              </div>
            </div>

            {/* 时效性 */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '13px',
                color: '#999',
                marginBottom: '8px',
              }}>
                时效性
              </div>
              <div style={{
                fontSize: '32px',
                fontWeight: 700,
                color: scoreResult.timelinessScore >= 80 ? '#52c41a' :
                       scoreResult.timelinessScore >= 60 ? '#faad14' : '#ff4d4f',
              }}>
                {scoreResult.timelinessScore}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#666',
                marginTop: '4px',
              }}>
                {scoreResult.expired ? '已超时' : '正常'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 完成度进度条 */}
      <div style={{ marginTop: '16px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
          fontSize: '13px',
          color: '#666',
        }}>
          <span>完成进度</span>
          <span>{scoreResult.completedCount}/{scoreResult.totalCount}</span>
        </div>
        <div style={{
          background: '#f0f0f0',
          borderRadius: '8px',
          height: '10px',
          overflow: 'hidden',
        }}>
          <div style={{
            background: `linear-gradient(90deg, ${grade.color} 0%, ${grade.color}cc 100%)`,
            height: '100%',
            width: `${(scoreResult.completedCount / Math.max(1, scoreResult.totalCount)) * 100}%`,
            borderRadius: '8px',
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* 时间信息 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '16px',
        padding: '12px 16px',
        background: '#f8f9fa',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#666',
      }}>
        <span>用时：{Math.round(scoreResult.timeSpent / 60)} 分钟</span>
        <span>时限：{scoreResult.timeLimit / 60} 分钟</span>
        <span style={{ color: scoreResult.expired ? '#ff4d4f' : '#52c41a' }}>
          {scoreResult.expired ? '⚠️ 超时' : '✓ 正常'}
        </span>
      </div>
    </div>
  );
}

export default ScoreDisplay;