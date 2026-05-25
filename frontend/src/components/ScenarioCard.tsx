import { Difficulty } from '../types';

/** 场景卡片属性 */
interface ScenarioCardProps {
  /** 场景名称 */
  name: string;
  /** 场景描述 */
  description: string;
  /** 难度等级 */
  difficulty: Difficulty;
  /** 适用科室列表 */
  departments: string[];
  /** 时间限制（分钟） */
  timeLimit: number;
  /** 规则数量 */
  ruleCount: number;
}

/** 获取难度显示文本 */
function getDifficultyText(difficulty: Difficulty): string {
  switch (difficulty) {
    case Difficulty.EASY:
      return '简单';
    case Difficulty.MEDIUM:
      return '中等';
    case Difficulty.HARD:
      return '困难';
    default:
      return '未知';
  }
}

/** 获取难度颜色 */
function getDifficultyColor(difficulty: Difficulty): string {
  switch (difficulty) {
    case Difficulty.EASY:
      return '#52c41a';
    case Difficulty.MEDIUM:
      return '#faad14';
    case Difficulty.HARD:
      return '#ff4d4f';
    default:
      return '#999';
  }
}

/**
 * 场景信息卡片组件
 * 显示当前飞检场景的核心信息
 */
export function ScenarioCard({
  name,
  description,
  difficulty,
  departments,
  timeLimit,
  ruleCount,
}: ScenarioCardProps) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '12px',
      padding: '20px',
      color: '#fff',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{name}</h2>
        <span style={{
          background: getDifficultyColor(difficulty),
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 500,
        }}>
          {getDifficultyText(difficulty)}
        </span>
      </div>

      <p style={{ margin: '0 0 16px 0', fontSize: '14px', opacity: 0.9, lineHeight: 1.5 }}>
        {description}
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px',
        fontSize: '13px',
      }}>
        <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '8px' }}>
          <div style={{ opacity: 0.8, marginBottom: '4px' }}>时间限制</div>
          <div style={{ fontWeight: 600 }}>{timeLimit} 分钟</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '8px' }}>
          <div style={{ opacity: 0.8, marginBottom: '4px' }}>规则数量</div>
          <div style={{ fontWeight: 600 }}>{ruleCount} 条</div>
        </div>
        <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.15)', padding: '10px', borderRadius: '8px' }}>
          <div style={{ opacity: 0.8, marginBottom: '4px' }}>适用科室</div>
          <div style={{ fontWeight: 600 }}>{departments.join('、')}</div>
        </div>
      </div>
    </div>
  );
}

export default ScenarioCard;