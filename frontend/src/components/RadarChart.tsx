interface RadarDataItem {
  /** 维度名称 */
  dimension: string;
  /** 得分 */
  score: number;
}

interface RadarChartProps {
  /** 雷达图数据 */
  data: RadarDataItem[];
  /** 图表尺寸 */
  size?: number;
}

/**
 * 雷达图组件
 * 展示多维度得分
 */
export function RadarChart({ data, size = 200 }: RadarChartProps) {
  // 计算每个维度的位置
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size * 0.35;
  const count = data.length;
  const angleStep = (2 * Math.PI) / count;

  // 计算每个点的坐标
  const points = data.map((item, index) => {
    const angle = index * angleStep - Math.PI / 2; // 从顶部开始
    const value = Math.min(100, Math.max(0, item.score)) / 100; // 归一化到 0-1
    const x = centerX + radius * value * Math.cos(angle);
    const y = centerY + radius * value * Math.sin(angle);
    return { ...item, x, y, angle };
  });

  // 生成外边框的点和网格线
  const gridLevels = [0.25, 0.5, 0.75, 1];
  const gridPolygons = gridLevels.map((level) => {
    const gridPoints = points.map((point) => {
      const angle = point.angle;
      return {
        x: centerX + radius * level * Math.cos(angle),
        y: centerY + radius * level * Math.sin(angle),
      };
    });
    return gridPoints;
  });

  // 数据区域的多边形点
  const dataPoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  // 标签位置
  const labelRadius = radius * 1.25;
  const labels = points.map((point) => ({
    text: point.dimension,
    x: centerX + labelRadius * Math.cos(point.angle),
    y: centerY + labelRadius * Math.sin(point.angle),
  }));

  return (
    <div style={{
      background: '#fff',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '16px',
        fontWeight: 600,
        color: '#1a1a2e',
      }}>
        能力雷达图
      </h3>

      {/* SVG 雷达图 */}
      <svg width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
        {/* 网格线 */}
        {gridPolygons.map((polygon, levelIndex) => (
          <polygon
            key={levelIndex}
            points={polygon.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="#e8e8e8"
            strokeWidth="1"
          />
        ))}

        {/* 坐标轴线 */}
        {points.map((point, index) => (
          <line
            key={index}
            x1={centerX}
            y1={centerY}
            x2={point.x}
            y2={point.y}
            stroke="#e8e8e8"
            strokeWidth="1"
          />
        ))}

        {/* 数据区域 */}
        <polygon
          points={dataPoints}
          fill="rgba(102, 126, 234, 0.3)"
          stroke="#667eea"
          strokeWidth="2"
        />

        {/* 数据点 */}
        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="5"
            fill="#667eea"
            stroke="#fff"
            strokeWidth="2"
          />
        ))}
      </svg>

      {/* 标签 */}
      <div style={{ position: 'relative', height: 0, width: size, margin: '-110px auto 0' }}>
        {labels.map((label, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: label.x,
              top: label.y,
              transform: 'translate(-50%, -50%)',
              fontSize: '11px',
              color: '#666',
              fontWeight: 500,
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            {label.text}
          </div>
        ))}
      </div>

      {/* 得分说明 */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        marginTop: '8px',
        justifyContent: 'center',
      }}>
        {data.map((item, index) => (
          <div
            key={index}
            style={{
              fontSize: '11px',
              color: '#666',
              background: '#f5f5f5',
              padding: '2px 8px',
              borderRadius: '4px',
            }}
          >
            {item.dimension}: {item.score}
          </div>
        ))}
      </div>
    </div>
  );
}

export default RadarChart;