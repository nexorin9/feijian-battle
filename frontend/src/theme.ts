/**
 * 主题配置
 * 包含颜色、字体、间距等设计 tokens
 */

export const colors = {
  // 主色调
  primary: '#667eea',
  primaryEnd: '#764ba2',
  primaryGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',

  // 状态色
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff',

  // 文字色
  textPrimary: '#1a1a2e',
  textSecondary: '#666',
  textTertiary: '#999',
  textInverse: '#fff',

  // 背景色
  bgPrimary: '#fff',
  bgSecondary: '#f0f2f5',
  bgDark: '#1a1a2e',
  bgCard: '#fff',

  // 边框色
  border: '#e5e4e7',
  borderLight: '#f0f0f0',

  // 代码色
  codeBg: '#f4f3ec',

  // 阴影
  shadowSm: '0 2px 8px rgba(0,0,0,0.08)',
  shadowMd: '0 4px 15px rgba(102,126,234,0.3)',
  shadowLg: '0 10px 40px rgba(0,0,0,0.2)',
};

export const darkColors = {
  // 主色调（暗色模式下调整）
  primary: '#c084fc',
  primaryEnd: '#a855f7',
  primaryGradient: 'linear-gradient(135deg, #c084fc 0%, #a855f7 100%)',

  // 状态色（暗色模式下调整）
  success: '#73d13d',
  warning: '#ffc53d',
  error: '#ff7875',
  info: '#40a9ff',

  // 文字色
  textPrimary: '#f3f4f6',
  textSecondary: '#9ca3af',
  textTertiary: '#6b7280',
  textInverse: '#1a1a2e',

  // 背景色
  bgPrimary: '#16171d',
  bgSecondary: '#1f2028',
  bgDark: '#0d0e11',
  bgCard: '#1f2028',

  // 边框色
  border: '#2e303a',
  borderLight: '#374151',

  // 代码色
  codeBg: '#1f2028',

  // 阴影
  shadowSm: '0 2px 8px rgba(0,0,0,0.3)',
  shadowMd: '0 4px 15px rgba(192,132,252,0.2)',
  shadowLg: '0 10px 40px rgba(0,0,0,0.4)',
};

export const typography = {
  fontFamily: {
    sans: "system-ui, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    heading: "system-ui, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    mono: "ui-monospace, Consolas, 'Courier New', monospace",
  },
  fontSize: {
    xs: '12px',
    sm: '13px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '28px',
    '4xl': '36px',
    '5xl': '48px',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.02em',
  },
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '32px',
  '4xl': '48px',
};

export const borderRadius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
};

export const transitions = {
  fast: '0.15s ease',
  normal: '0.2s ease',
  slow: '0.3s ease',
};

// 断点
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
};

// 响应式工具函数
export const mediaQuery = {
  sm: `@media (max-width: ${breakpoints.sm})`,
  md: `@media (max-width: ${breakpoints.md})`,
  lg: `@media (max-width: ${breakpoints.lg})`,
  xl: `@media (max-width: ${breakpoints.xl})`,
};

// 动画关键帧
export const keyframes = {
  pulse: `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `,
  blink: `
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
  `,
  slideUp: `
    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `,
  slideDown: `
    @keyframes slideDown {
      from { transform: translateY(-20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `,
  fadeIn: `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `,
  scaleIn: `
    @keyframes scaleIn {
      from { transform: scale(0.9); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `,
  bounce: `
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
  `,
  shake: `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }
  `,
  scoreFloat: `
    @keyframes scoreFloat {
      0% { transform: translateY(0) scale(1); opacity: 1; }
      100% { transform: translateY(-30px) scale(1.2); opacity: 0; }
    }
  `,
};

// 主题类型
export type ThemeMode = 'light' | 'dark';

// 完整主题对象
export interface Theme {
  colors: typeof colors;
  darkColors: typeof darkColors;
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  transitions: typeof transitions;
  breakpoints: typeof breakpoints;
  mediaQuery: typeof mediaQuery;
  mode: ThemeMode;
}

// 创建主题
export function createTheme(mode: ThemeMode): Theme {
  return {
    colors,
    darkColors,
    typography,
    spacing,
    borderRadius,
    transitions,
    breakpoints,
    mediaQuery,
    mode,
  };
}

// 获取当前激活的颜色（根据主题模式）
export function getColors(mode: ThemeMode) {
  return mode === 'dark' ? { ...colors, ...darkColors } : colors;
}

// 游戏化主题预设
export const gameTheme = {
  // 计时器颜色
  timer: {
    safe: colors.success,
    warning: colors.warning,
    danger: colors.error,
    paused: colors.warning,
  },
  // 得分颜色
  score: {
    high: colors.success,
    medium: colors.warning,
    low: colors.error,
  },
  // 按钮渐变
  buttonGradient: colors.primaryGradient,
  // 卡片阴影
  cardShadow: colors.shadowSm,
};

// 导出所有关键帧为 CSS 字符串
export const animationStyles = Object.values(keyframes).join('\n');

export default {
  colors,
  darkColors,
  typography,
  spacing,
  borderRadius,
  transitions,
  breakpoints,
  mediaQuery,
  keyframes,
  createTheme,
  getColors,
  gameTheme,
  animationStyles,
};