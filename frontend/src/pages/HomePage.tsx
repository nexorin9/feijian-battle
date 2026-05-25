import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Use string literal type for difficulty keys
type DifficultyKey = 'EASY' | 'MEDIUM' | 'HARD';

interface ScenarioPreviewProps {
  difficulty: DifficultyKey;
  onStart: () => void;
}

interface HistoryItem {
  id: string;
  scenarioName: string;
  score: number;
  date: string;
  difficulty: string;
}

/**
 * 场景预览组件
 */
function ScenarioPreview({ difficulty, onStart }: ScenarioPreviewProps) {
  const difficultyLabels: Record<DifficultyKey, string> = {
    EASY: '简单',
    MEDIUM: '中等',
    HARD: '困难',
  };

  const difficultyColors: Record<DifficultyKey, string> = {
    EASY: '#52c41a',
    MEDIUM: '#faad14',
    HARD: '#ff4d4f',
  };

  const ruleTypes = ['费用审核', '药品管理', '诊疗项目', '耗材规范', '行为规范'];

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>场景预览</h3>
        <span style={{
          padding: '4px 12px',
          background: difficultyColors[difficulty],
          color: '#fff',
          borderRadius: '4px',
          fontSize: '12px',
        }}>
          {difficultyLabels[difficulty]}
        </span>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px',
        marginBottom: '16px',
      }}>
        {ruleTypes.map((type) => (
          <div
            key={type}
            style={{
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#667eea',
            }} />
            {type}
          </div>
        ))}
      </div>

      <div style={{
        padding: '10px',
        background: '#e6f7ff',
        borderRadius: '6px',
        fontSize: '12px',
        color: '#1890ff',
        marginBottom: '16px',
      }}>
        ⚠️ 包含 {ruleTypes.length} 个规则维度，约需 10 分钟完成
      </div>

      <button
        onClick={onStart}
        style={{
          width: '100%',
          padding: '12px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        开始演练
      </button>
    </div>
  );
}

/**
 * 历史记录项组件
 */
function HistoryItemComponent({ item }: { item: HistoryItem }) {
  return (
    <div style={{
      padding: '12px',
      background: '#f8f9fa',
      borderRadius: '8px',
      marginBottom: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      cursor: 'pointer',
      transition: 'background 0.2s',
    }}>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 500, color: '#333' }}>
          {item.scenarioName}
        </div>
        <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
          {item.date} · {item.difficulty}
        </div>
      </div>
      <div style={{
        fontSize: '18px',
        fontWeight: 700,
        color: item.score >= 80 ? '#52c41a' : item.score >= 60 ? '#faad14' : '#ff4d4f',
      }}>
        {item.score}
      </div>
    </div>
  );
}

/**
 * 难度选择器组件
 */
function DifficultySelector({
  selected,
  onChange,
}: {
  selected: DifficultyKey;
  onChange: (d: DifficultyKey) => void;
}) {
  const difficulties: { key: DifficultyKey; label: string; desc: string }[] = [
    { key: 'EASY', label: '简单', desc: '适合新手入门' },
    { key: 'MEDIUM', label: '中等', desc: '有一定挑战性' },
    { key: 'HARD', label: '困难', desc: '高难度实战模拟' },
  ];

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      marginBottom: '16px',
    }}>
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>选择难度</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        {difficulties.map(({ key, label, desc }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            style={{
              padding: '16px 12px',
              background: selected === key ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f8f9fa',
              color: selected === key ? '#fff' : '#333',
              border: selected === key ? 'none' : '1px solid #e8e8e8',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '12px', opacity: selected === key ? 0.8 : 0.6 }}>{desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 如何游玩组件
 */
function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', fontWeight: 700 }}>如何玩飞检备战擂</h2>

        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 600, color: '#667eea' }}>1. 选择难度</h4>
          <p style={{ margin: 0, fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
            根据您的熟悉程度选择简单、中等或困难难度。难度越高，规则越多，时间越紧。
          </p>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 600, color: '#667eea' }}>2. 准备材料</h4>
          <p style={{ margin: 0, fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
            在限定时间内，针对随机抽取的飞检规则勾选您已准备好的材料项。系统会实时计算完整度得分。
          </p>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 600, color: '#667eea' }}>3. 提交答案</h4>
          <p style={{ margin: 0, fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
            时间结束前可随时提交。时间耗尽后，系统会自动提交并计算最终得分。
          </p>
        </div>

        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 600, color: '#667eea' }}>4. 查看报告</h4>
          <p style={{ margin: 0, fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
            演练结束后，您将看到备战不足清单，明确指出哪些材料还未准备，建议优先补充哪些项目。
          </p>
        </div>

        <button
          onClick={onClose}
          style={{
            marginTop: '24px',
            width: '100%',
            padding: '12px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          我知道了
        </button>
      </div>
    </div>
  );
}

/**
 * 首页
 * 包含难度选择、场景预览、历史记录和快速开始按钮
 */
export function HomePage() {
  const navigate = useNavigate();
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyKey>('MEDIUM');
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // 模拟历史记录数据
  const historyItems: HistoryItem[] = [
    { id: '1', scenarioName: '住院费用专项检查', score: 85, date: '2026/05/25', difficulty: '中等' },
    { id: '2', scenarioName: '药品规范使用检查', score: 72, date: '2026/05/24', difficulty: '困难' },
    { id: '3', scenarioName: '诊疗项目计费检查', score: 90, date: '2026/05/23', difficulty: '简单' },
  ];

  const handleStart = () => {
    // 导航到游戏页面，传递难度参数
    navigate(`/game?difficulty=${selectedDifficulty}`);
  };

  const handleReplay = (historyId: string) => {
    // 实现回放逻辑
    console.log('Replay:', historyId);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* 标题区域 */}
        <div style={{
          textAlign: 'center',
          marginBottom: '32px',
          paddingTop: '20px',
        }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 700,
            color: '#fff',
            margin: '0 0 8px 0',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}>
            飞检备战擂
          </h1>
          <p style={{
            fontSize: '16px',
            color: 'rgba(255,255,255,0.9)',
            margin: 0,
          }}>
            医保飞行检查规则演练沙盘
          </p>
        </div>

        {/* 如何游玩按钮 */}
        <div style={{
          textAlign: 'center',
          marginBottom: '24px',
        }}>
          <button
            onClick={() => setShowHowToPlay(true)}
            style={{
              padding: '8px 20px',
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '20px',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            🎮 如何游玩
          </button>
        </div>

        {/* 难度选择器 */}
        <DifficultySelector
          selected={selectedDifficulty}
          onChange={setSelectedDifficulty}
        />

        {/* 场景预览 */}
        <ScenarioPreview
          difficulty={selectedDifficulty}
          onStart={handleStart}
        />

        {/* 历史记录 */}
        {historyItems.length > 0 && (
          <div style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            marginTop: '16px',
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600 }}>历史记录</h3>
            {historyItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleReplay(item.id)}
              >
                <HistoryItemComponent item={item} />
              </div>
            ))}
          </div>
        )}

        {/* 底部版权 */}
        <div style={{
          textAlign: 'center',
          marginTop: '32px',
          paddingBottom: '20px',
          fontSize: '12px',
          color: 'rgba(255,255,255,0.7)',
        }}>
          飞检备战擂 v1.0 · 仅供培训演练使用
        </div>
      </div>

      {/* 如何游玩弹窗 */}
      {showHowToPlay && (
        <HowToPlay onClose={() => setShowHowToPlay(false)} />
      )}
    </div>
  );
}

export default HomePage;