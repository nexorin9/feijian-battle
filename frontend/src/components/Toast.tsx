import { useState, useEffect, useCallback } from 'react';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

/**
 * Toast 通知 Hook
 * 用于显示临时通知
 */
export interface UseToastConfig {
  duration?: number; // 显示时长（毫秒）
}

export function useToast(config: UseToastConfig = {}) {
  const { duration = 3000 } = config;
  const [toasts, setToasts] = useState<Toast[]>([]);

  // 显示通知
  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);

    // 自动移除
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);

    return id;
  }, [duration]);

  // 移除通知
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 快捷方法
  const success = useCallback((message: string) => showToast(message, 'success'), [showToast]);
  const warning = useCallback((message: string) => showToast(message, 'warning'), [showToast]);
  const error = useCallback((message: string) => showToast(message, 'error'), [showToast]);
  const info = useCallback((message: string) => showToast(message, 'info'), [showToast]);

  return {
    toasts,
    showToast,
    removeToast,
    success,
    warning,
    error,
    info,
  };
}

/**
 * Toast 容器组件
 * 渲染所有活跃的通知
 */
interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          onClick={() => onRemove(toast.id)}
          style={{ cursor: 'pointer' }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}

/**
 * 得分飞升组件
 * 显示得分上升的动画效果
 */
interface ScoreFlyUpProps {
  score: number;
  x: number;
  y: number;
  onComplete?: () => void;
}

export function ScoreFlyUp({ score, x, y, onComplete }: ScoreFlyUpProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 800);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      className="score-fly-up"
      style={{
        position: 'fixed',
        left: x,
        top: y,
        color: '#52c41a',
        fontSize: '20px',
        fontWeight: 700,
        pointerEvents: 'none',
        zIndex: 9998,
      }}
    >
      +{score}
    </div>
  );
}

export default useToast;