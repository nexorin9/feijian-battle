import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { api } from '../services/api';

interface StatsSummary {
  totalGames: number;
  totalTimeSpent: number;
  avgScore: number;
  timeoutCount: number;
  departmentStats: {
    department: string;
    gamesPlayed: number;
    avgScore: number;
  }[];
  ruleDeficiencyStats: {
    ruleName: string;
    deficiencyCount: number;
    category: string;
  }[];
  scenarioDifficultyStats: {
    difficulty: string;
    count: number;
    avgScore: number;
  }[];
  scoreTrend: {
    date: string;
    avgScore: number;
    gamesPlayed: number;
  }[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const StatsPage: React.FC = () => {
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await api.fetchStatsSummary();
      setStats(data);
      setError(null);
    } catch (err) {
      console.error('Failed to load stats:', err);
      setError('加载统计数据失败');
      // Use mock data for demo
      setStats(generateMockStats());
    } finally {
      setLoading(false);
    }
  };

  const generateMockStats = (): StatsSummary => ({
    totalGames: 156,
    totalTimeSpent: 4680,
    avgScore: 72.5,
    timeoutCount: 23,
    departmentStats: [
      { department: '医保办', gamesPlayed: 45, avgScore: 78.3 },
      { department: '医务科', gamesPlayed: 38, avgScore: 71.2 },
      { department: '护理部', gamesPlayed: 32, avgScore: 68.9 },
      { department: '信息科', gamesPlayed: 28, avgScore: 74.5 },
      { department: '药剂科', gamesPlayed: 13, avgScore: 65.8 },
    ],
    ruleDeficiencyStats: [
      { ruleName: '药品盘点与有效期管理', deficiencyCount: 45, category: '药品' },
      { ruleName: '耗材出入库记录', deficiencyCount: 38, category: '耗材' },
      { ruleName: '收费项目与医嘱一致性', deficiencyCount: 32, category: '费用' },
      { ruleName: '病历书写规范性', deficiencyCount: 28, category: '诊疗' },
      { ruleName: '设备维护记录', deficiencyCount: 22, category: '行为' },
      { ruleName: '抗菌药物使用管理', deficiencyCount: 18, category: '药品' },
      { ruleName: '特殊药品管理', deficiencyCount: 15, category: '药品' },
      { ruleName: '检查检验报告时限', deficiencyCount: 12, category: '诊疗' },
    ],
    scenarioDifficultyStats: [
      { difficulty: '简单', count: 52, avgScore: 85.2 },
      { difficulty: '中等', count: 68, avgScore: 71.8 },
      { difficulty: '困难', count: 36, avgScore: 58.4 },
    ],
    scoreTrend: [
      { date: '05-20', avgScore: 68.5, gamesPlayed: 8 },
      { date: '05-21', avgScore: 72.3, gamesPlayed: 12 },
      { date: '05-22', avgScore: 70.8, gamesPlayed: 10 },
      { date: '05-23', avgScore: 75.2, gamesPlayed: 15 },
      { date: '05-24', avgScore: 73.6, gamesPlayed: 11 },
      { date: '05-25', avgScore: 76.8, gamesPlayed: 14 },
      { date: '05-26', avgScore: 74.1, gamesPlayed: 9 },
    ],
  });

  if (loading) {
    return (
      <div className="stats-page">
        <div className="loading">加载中...</div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="stats-page">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="stats-page">
        <div className="no-data">暂无统计数据</div>
      </div>
    );
  }

  return (
    <div className="stats-page">
      <div className="stats-header">
        <h1>备战演练数据统计</h1>
        <button onClick={loadStats} className="refresh-btn">刷新数据</button>
      </div>

      {/* 概览卡片 */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-label">总演练场次</div>
          <div className="stat-value">{stats.totalGames}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">总练习时长</div>
          <div className="stat-value">{Math.round(stats.totalTimeSpent / 60)}h</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">平均得分</div>
          <div className="stat-value">{stats.avgScore.toFixed(1)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">超时次数</div>
          <div className="stat-value highlight">{stats.timeoutCount}</div>
        </div>
      </div>

      {/* 得分趋势图 */}
      <div className="chart-section">
        <h2>得分趋势</h2>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={stats.scoreTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="avgScore" stroke="#8884d8" fill="#8884d8" name="平均得分" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-row">
        {/* 科室备战评分统计 */}
        <div className="chart-section half">
          <h2>科室备战评分</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.departmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" fill="#0088FE" name="平均得分" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 规则缺陷分布 */}
        <div className="chart-section half">
          <h2>规则缺陷分布（Top 8）</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.ruleDeficiencyStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="ruleName" type="category" width={120} />
                <Tooltip />
                <Legend />
                <Bar dataKey="deficiencyCount" fill="#00C49F" name="遗漏次数" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-row">
        {/* 场景难度分布 */}
        <div className="chart-section half">
          <h2>场景难度分布</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={stats.scenarioDifficultyStats}
                  dataKey="count"
                  nameKey="difficulty"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {stats.scenarioDifficultyStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 难度与得分关系 */}
        <div className="chart-section half">
          <h2>难度与平均得分</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.scenarioDifficultyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="difficulty" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" fill="#FFBB28" name="平均得分" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <style>{`
        .stats-page {
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
        }
        .stats-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .stats-header h1 {
          font-size: 24px;
          font-weight: 600;
          color: var(--color-text-primary);
        }
        .refresh-btn {
          padding: 8px 16px;
          background: var(--color-primary, #0088FE);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }
        .refresh-btn:hover {
          opacity: 0.9;
        }
        .stats-overview {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .stat-card {
          background: var(--color-card-bg, white);
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          text-align: center;
        }
        .stat-label {
          font-size: 14px;
          color: var(--color-text-secondary, #666);
          margin-bottom: 8px;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 700;
          color: var(--color-text-primary, #333);
        }
        .stat-value.highlight {
          color: #FF8042;
        }
        .chart-section {
          background: var(--color-card-bg, white);
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .chart-section h2 {
          font-size: 16px;
          font-weight: 600;
          color: var(--color-text-primary, #333);
          margin-bottom: 16px;
        }
        .chart-section.half {
          flex: 1;
          min-width: 0;
        }
        .charts-row {
          display: flex;
          gap: 24px;
        }
        .chart-container {
          width: 100%;
        }
        .loading, .error, .no-data {
          text-align: center;
          padding: 60px 20px;
          color: var(--color-text-secondary, #666);
        }
        @media (max-width: 768px) {
          .stats-overview {
            grid-template-columns: repeat(2, 1fr);
          }
          .charts-row {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default StatsPage;