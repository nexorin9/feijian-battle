import { useCallback, useRef } from 'react';

/**
 * 音效类型枚举
 */
export type SoundType = 'warning' | 'timeout' | 'score' | 'complete' | 'start' | 'click';

/**
 * 音效Hook配置
 */
export interface UseSoundConfig {
  enabled?: boolean;
  volume?: number; // 0-1
}

/**
 * Web Audio API 音效Hook
 * 使用合成音效，无需外部音频文件
 */
export function useSound(config: UseSoundConfig = {}) {
  const { enabled = true, volume = 0.5 } = config;
  const audioContextRef = useRef<AudioContext | null>(null);

  // 获取或创建 AudioContext
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  // 播放指定类型音效
  const playSound = useCallback((type: SoundType) => {
    if (!enabled) return;

    try {
      const ctx = getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // 设置音量
      gainNode.gain.value = volume;

      // 根据类型设置不同的音效参数
      switch (type) {
        case 'warning':
          // 警告音 - 双音急促
          oscillator.frequency.setValueAtTime(880, ctx.currentTime);
          oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
          oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.2);
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.3);
          break;

        case 'timeout':
          // 超时音 - 低沉长音
          oscillator.frequency.setValueAtTime(220, ctx.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.5);
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.8);
          break;

        case 'score':
          // 得分音 - 上升音调
          oscillator.frequency.setValueAtTime(523, ctx.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(784, ctx.currentTime + 0.15);
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.2);
          break;

        case 'complete':
          // 完成音 - 欢快上升
          oscillator.frequency.setValueAtTime(523, ctx.currentTime);
          oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
          oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
          oscillator.frequency.setValueAtTime(1047, ctx.currentTime + 0.3);
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.4);
          break;

        case 'start':
          // 开始音 - 单音清脆
          oscillator.frequency.setValueAtTime(440, ctx.currentTime);
          oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.05);
          gainNode.gain.setValueAtTime(volume, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.15);
          break;

        case 'click':
          // 点击音 - 短促轻巧
          oscillator.frequency.setValueAtTime(1000, ctx.currentTime);
          gainNode.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + 0.05);
          break;
      }
    } catch (e) {
      // 静默失败，不影响主流程
      console.warn('Audio playback failed:', e);
    }
  }, [enabled, volume, getAudioContext]);

  // 播放警告音效（当剩余时间少于20%时）
  const playWarning = useCallback(() => playSound('warning'), [playSound]);

  // 播放超时音效
  const playTimeout = useCallback(() => playSound('timeout'), [playSound]);

  // 播放得分音效
  const playScore = useCallback(() => playSound('score'), [playSound]);

  // 播放完成音效
  const playComplete = useCallback(() => playSound('complete'), [playSound]);

  // 播放开始音效
  const playStart = useCallback(() => playSound('start'), [playSound]);

  // 播放点击音效
  const playClick = useCallback(() => playSound('click'), [playSound]);

  return {
    playSound,
    playWarning,
    playTimeout,
    playScore,
    playComplete,
    playStart,
    playClick,
  };
}

export default useSound;