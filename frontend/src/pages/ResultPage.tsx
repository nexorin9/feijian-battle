import { useNavigate } from 'react-router-dom';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { DeficiencyList } from '../components/DeficiencyList';
import { RecommendationPanel } from '../components/RecommendationPanel';
import { RadarChart } from '../components/RadarChart';
import { ExportButton } from '../components/ExportButton';
import type { ScoreResult, DeficiencyReport } from '../types';

interface ResultPageProps {
  /** 评分结果 */
  scoreResult: ScoreResult;
  /** 备战不足报告 */
  deficiencyReport: DeficiencyReport;
  /** 场景名称 */
  scenarioName: string;
  /** 难度等级 */
  difficulty: string;
}

/**
 * 结果页面
 * 展示演练完成后的备战不足清单和评分详情
 */
export function ResultPage({
  scoreResult,
  deficiencyReport,
  scenarioName,
  difficulty,
}: ResultPageProps) {
  const navigate = useNavigate();

  // 计算时间效率
  const timeEfficiency = scoreResult.timeLimit > 0
    ? Math.round((1 - scoreResult.timeSpent / scoreResult.timeLimit) * 100)
    : 0;

  // 雷达图数据
  const radarData = [
    { dimension: '完整度', score: scoreResult.completenessScore },
    { dimension: '时效性', score: scoreResult.timelinessScore },
    { dimension: '准确性', score: Math.round(scoreResult.completenessScore * 0.95) }, // 模拟准确性分数
    { dimension: '覆盖率', score: Math.round((scoreResult.completedCount / Math.max(1, scoreResult.totalCount)) * 100) },
    { dimension: '效率', score: Math.max(0, timeEfficiency) },
  ];

  // 规则维度得分
  const ruleScores = scoreResult.ruleScores || [];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
      padding: '20px',
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* 页面标题 */}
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
            演练结果报告
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#666',
            margin: 0,
          }}>
            {scenarioName} - {difficulty}难度 · 用时{Math.round(scoreResult.timeSpent / 60)}分钟
          </p>
        </div>

        {/* 综合得分卡片 */}
        <ScoreDisplay scoreResult={scoreResult} />

        {/* 主内容区域 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 300px',
          gap: '20px',
          marginBottom: '20px',
        }}>
          {/* 左侧：备战不足清单 */}
          <div>
            <DeficiencyList deficiencyItems={deficiencyReport.deficiencyItems} />
          </div>

          {/* 右侧：雷达图和推荐行动 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 雷达图 */}
            <RadarChart data={radarData} />

            {/* 推荐行动 */}
            <RecommendationPanel
              recommendations={deficiencyReport.deficiencyItems.map(item => ({
                action: item.recommendedAction,
                priority: item.priority,
                reason: item.reason,
              }))}
              overallRecommendation={deficiencyReport.overallRecommendation}
            />
          </div>
        </div>

        {/* 规则维度得分 */}
        {ruleScores.length > 0 && (
          <div style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}>
            <h3 style={{
              margin: '0 0 16px 0',
              fontSize: '16px',
              fontWeight: 600,
              color: '#1a1a2e',
            }}>
              各规则维度得分
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '12px',
            }}>
              {ruleScores.map((rule) => (
                <div
                  key={rule.ruleId}
                  style={{
                    padding: '12px',
                    background: '#f8f9fa',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${
                      rule.score >= 80 ? '#52c41a' :
                      rule.score >= 60 ? '#faad14' : '#ff4d4f'
                    }`,
                  }}
                >
                  <div style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#333',
                    marginBottom: '6px',
                  }}>
                    {rule.ruleName}
                  </div>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: 700,
                    color: rule.score >= 80 ? '#52c41a' :
                           rule.score >= 60 ? '#faad14' : '#ff4d4f',
                  }}>
                    {rule.score}
                  </div>
                  <div style={{ fontSize: '11px', color: '#999' }}>
                    {rule.completedItems}/{rule.totalItems} 项完成
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 导出和操作按钮 */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center',
          marginBottom: '20px',
        }}>
          <ExportButton
            scoreResult={scoreResult}
            deficiencyReport={deficiencyReport}
            scenarioName={scenarioName}
          />
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '12px 32px',
              fontSize: '14px',
              fontWeight: 600,
              background: '#fff',
              color: '#667eea',
              border: '2px solid #667eea',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#667eea';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#fff';
              e.currentTarget.style.color = '#667eea';
            }}
          >
            返回首页
          </button>
        </div>

        {/* 底部说明 */}
        <div style={{
          textAlign: 'center',
          padding: '16px',
          fontSize: '12px',
          color: '#999',
        }}>
          本报告仅作为演练参考，不作为正式医保审核依据
        </div>
      </div>
    </div>
  );
}

export default ResultPage;