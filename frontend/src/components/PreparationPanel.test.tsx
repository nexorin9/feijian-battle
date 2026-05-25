import { render, screen, fireEvent } from '@testing-library/react';
import { PreparationPanel } from './PreparationPanel';
import type { PreparationItem } from '../types';

describe('PreparationPanel', () => {
  const mockItems: PreparationItem[] = [
    {
      id: 'item-1',
      name: '住院患者费用清单',
      description: '近3个月住院患者完整费用明细账',
      required: true,
      suggestedTime: 2,
    },
    {
      id: 'item-2',
      name: '医嘱执行记录',
      description: '核对医嘱与实际计费一致性',
      required: true,
      suggestedTime: 3,
    },
    {
      id: 'item-3',
      name: '药品库存明细',
      description: '药房库存与销售记录对照表',
      required: false,
      suggestedTime: 2,
    },
  ];

  const mockOnToggle = jest.fn();

  beforeEach(() => {
    mockOnToggle.mockClear();
  });

  it('renders preparation items correctly', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    expect(screen.getByText('材料准备清单')).toBeInTheDocument();
    expect(screen.getByText('住院患者费用清单')).toBeInTheDocument();
    expect(screen.getByText('医嘱执行记录')).toBeInTheDocument();
    expect(screen.getByText('药品库存明细')).toBeInTheDocument();
  });

  it('displays completeness progress', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    expect(screen.getByText('0/3')).toBeInTheDocument();
  });

  it('shows completed items with correct count', () => {
    const completedIds = new Set<string>(['item-1']);
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    expect(screen.getByText('1/3')).toBeInTheDocument();
  });

  it('calls onToggle when checkbox is clicked', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);

    expect(mockOnToggle).toHaveBeenCalledWith('item-1', true);
  });

  it('disables interactions when disabled prop is true', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
        disabled={true}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);

    expect(mockOnToggle).not.toHaveBeenCalled();
  });

  it('displays required indicator for required items', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    const requiredIndicators = screen.getAllByText('*');
    expect(requiredIndicators.length).toBe(2); // item-1 and item-2 are required
  });

  it('displays suggested completion time', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={mockItems}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    expect(screen.getAllByText(/建议完成时长：\d+ 分钟/).length).toBe(3);
  });

  it('shows empty state when no items', () => {
    const completedIds = new Set<string>();
    render(
      <PreparationPanel
        items={[]}
        completedIds={completedIds}
        onToggle={mockOnToggle}
      />
    );

    expect(screen.getByText('暂无准备项')).toBeInTheDocument();
  });
});