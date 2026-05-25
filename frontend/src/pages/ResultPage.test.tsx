import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ResultPage } from './ResultPage';
import type { ScoreResult, DeficiencyReport } from '../types';

// Mock data for testing
const mockScoreResult = {
  scenarioId: 'test-scenario-1',
  completenessScore: 75,
  timelinessScore: 85,
  totalScore: 78,
  completedCount: 5,
  totalCount: 8,
  timeSpent: 420,
  timeLimit: 600,
  missedItems: [],
  expired: false,
  ruleScores: [
    { ruleId: 'rule-1', ruleName: '费用审核', score: 80, completedItems: 4, totalItems: 5 },
    { ruleId: 'rule-2', ruleName: '药品管理', score: 70, completedItems: 3, totalItems: 4 },
  ],
};

const mockDeficiencyReport = {
  summary: '演练完成，发现部分备战不足项',
  deficiencyItems: [
    {
      ruleId: 'rule-1',
      ruleName: '费用审核',
      itemName: '部分患者费用明细缺失',
      reason: '部分患者费用明细收集不完整',
      recommendedAction: '补充缺失的患者费用明细',
      priority: 'high' as const,
    },
    {
      ruleId: 'rule-2',
      ruleName: '药品管理',
      itemName: '药品库存记录不准确',
      reason: '药品进出库记录有出入',
      recommendedAction: '核对药品库存并修正记录',
      priority: 'medium' as const,
    },
  ],
  overallRecommendation: '建议加强日常费用审核管理，确保所有患者费用明细完整准确。',
};

function renderWithRouter(ui: React.ReactElement) {
  return render(ui, { wrapper: ({ children }) => (
    <MemoryRouter>{children}</MemoryRouter>
  )});
}

describe('ResultPage', () => {
  it('renders result page with title', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText('演练结果报告')).toBeInTheDocument();
  });

  it('displays score information', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText(/78/)).toBeInTheDocument();
  });

  it('displays deficiency items', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText('费用审核')).toBeInTheDocument();
    expect(screen.getByText('药品管理')).toBeInTheDocument();
  });

  it('displays overall recommendation', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText(/建议加强日常费用审核管理/)).toBeInTheDocument();
  });

  it('has return to home button', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText('返回首页')).toBeInTheDocument();
  });

  it('displays comprehensive score section', () => {
    renderWithRouter(
      <ResultPage
        scoreResult={mockScoreResult as ScoreResult}
        deficiencyReport={mockDeficiencyReport}
        scenarioName="测试场景"
        difficulty="EASY"
      />
    );

    expect(screen.getByText('综合得分')).toBeInTheDocument();
  });
});