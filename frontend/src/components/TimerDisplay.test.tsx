import { render, screen } from '@testing-library/react';
import { TimerDisplay } from './TimerDisplay';

describe('TimerDisplay', () => {
  it('renders with correct time format', () => {
    render(
      <TimerDisplay
        remainingSeconds={125}
        totalSeconds={300}
      />
    );

    expect(screen.getByText('02:05')).toBeInTheDocument(); // 125 seconds = 2:05
  });

  it('displays remaining time', () => {
    render(
      <TimerDisplay
        remainingSeconds={180}
        totalSeconds={300}
      />
    );

    expect(screen.getByText('剩余 180 秒')).toBeInTheDocument();
    expect(screen.getByText('总计 300 秒')).toBeInTheDocument();
  });

  it('shows paused state', () => {
    render(
      <TimerDisplay
        remainingSeconds={200}
        totalSeconds={300}
        isPaused={true}
      />
    );

    expect(screen.getByText('已暂停')).toBeInTheDocument();
  });

  it('shows expired state', () => {
    render(
      <TimerDisplay
        remainingSeconds={0}
        totalSeconds={300}
        isExpired={true}
      />
    );

    expect(screen.getByText('时间到！')).toBeInTheDocument();
  });

  it('displays zero time correctly', () => {
    render(
      <TimerDisplay
        remainingSeconds={0}
        totalSeconds={600}
      />
    );

    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('displays large time values correctly', () => {
    render(
      <TimerDisplay
        remainingSeconds={3600}
        totalSeconds={3600}
      />
    );

    expect(screen.getByText('60:00')).toBeInTheDocument();
  });
});