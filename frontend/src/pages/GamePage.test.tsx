import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GamePage } from './GamePage';

// Mock the useSound hook
jest.mock('../hooks', () => ({
  useSound: jest.fn(() => ({
    playWarning: jest.fn(),
    playTimeout: jest.fn(),
    playScore: jest.fn(),
    playComplete: jest.fn(),
    playStart: jest.fn(),
    playClick: jest.fn(),
  })),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(ui, { wrapper: ({ children }) => (
    <MemoryRouter>{children}</MemoryRouter>
  )});
}

describe('GamePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders game page with title', () => {
    renderWithRouter(<GamePage />);

    expect(screen.getByText('飞检备战擂')).toBeInTheDocument();
    expect(screen.getByText('医保飞行检查规则演练沙盘')).toBeInTheDocument();
  });

  it('displays scenario card with mock scenario', () => {
    renderWithRouter(<GamePage />);

    expect(screen.getByText('住院费用专项检查')).toBeInTheDocument();
  });

  it('displays preparation panel with items', () => {
    renderWithRouter(<GamePage />);

    expect(screen.getByText('材料准备清单')).toBeInTheDocument();
    expect(screen.getByText('住院患者费用清单')).toBeInTheDocument();
    expect(screen.getByText('医嘱执行记录')).toBeInTheDocument();
    expect(screen.getByText('药品库存明细')).toBeInTheDocument();
  });

  it('shows start button initially', () => {
    renderWithRouter(<GamePage />);

    expect(screen.getByText('开始演练')).toBeInTheDocument();
  });

  it('displays timer information', () => {
    renderWithRouter(<GamePage />);

    // Check for remaining time label
    expect(screen.getByText('剩余时间')).toBeInTheDocument();
  });

  it('can start game and shows playing state', async () => {
    renderWithRouter(<GamePage />);

    const startButton = screen.getByText('开始演练');
    fireEvent.click(startButton);

    // After starting, the game state should show "进行中" (playing)
    await waitFor(() => {
      expect(screen.getByText('进行中')).toBeInTheDocument();
    });
  });
});