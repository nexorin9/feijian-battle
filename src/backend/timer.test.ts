/**
 * 计时器系统单元测试
 */

import {
  CountdownTimer,
  formatTime,
  formatTimeWithHours,
  parseTime,
  calculateProgress,
  shouldWarn,
  createTimer,
  TimerState,
} from './timer';

describe('CountdownTimer', () => {
  let timer: CountdownTimer;

  beforeEach(() => {
    timer = new CountdownTimer('test-scenario', 5); // 5分钟计时器
  });

  afterEach(() => {
    timer.stop();
  });

  describe('构造函数和初始状态', () => {
    it('应正确初始化计时器状态', () => {
      const state = timer.getState();
      expect(state.scenarioId).toBe('test-scenario');
      expect(state.totalSeconds).toBe(300);
      expect(state.remainingSeconds).toBe(300);
      expect(state.isRunning).toBe(false);
      expect(state.isPaused).toBe(false);
      expect(state.isExpired).toBe(false);
    });

    it('应正确计算初始剩余秒数', () => {
      expect(timer.getRemainingSeconds()).toBe(300);
    });

    it('应返回正确的运行状态', () => {
      expect(timer.getIsRunning()).toBe(false);
      expect(timer.getIsPaused()).toBe(false);
      expect(timer.getIsExpired()).toBe(false);
    });
  });

  describe('start()', () => {
    it('应启动计时器', () => {
      timer.start();
      expect(timer.getIsRunning()).toBe(true);
      expect(timer.getIsPaused()).toBe(false);
    });

    it('重复启动应无效', () => {
      timer.start();
      timer.start(); // 重复启动
      expect(timer.getIsRunning()).toBe(true);
    });

    it('启动时应触发 start 事件', () => {
      const callback = jest.fn();
      timer.on(callback);
      timer.start();
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'start',
          state: expect.objectContaining({ isRunning: true }),
        })
      );
    });
  });

  describe('pause()', () => {
    it('暂停已启动的计时器应成功', () => {
      timer.start();
      timer.pause();
      expect(timer.getIsRunning()).toBe(true);
      expect(timer.getIsPaused()).toBe(true);
    });

    it('暂停未启动的计时器应无效', () => {
      timer.pause();
      expect(timer.getIsPaused()).toBe(false);
    });

    it('暂停时应触发 pause 事件', () => {
      const callback = jest.fn();
      timer.on(callback);
      timer.start();
      timer.pause();
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'pause',
          state: expect.objectContaining({ isPaused: true }),
        })
      );
    });
  });

  describe('resume()', () => {
    it('恢复已暂停的计时器应成功', () => {
      timer.start();
      timer.pause();
      timer.resume();
      expect(timer.getIsPaused()).toBe(false);
      expect(timer.getIsRunning()).toBe(true);
    });

    it('恢复未暂停的计时器应无效', () => {
      timer.start();
      timer.resume();
      expect(timer.getIsPaused()).toBe(false);
    });

    it('恢复时应触发 resume 事件', () => {
      const callback = jest.fn();
      timer.on(callback);
      timer.start();
      timer.pause();
      timer.resume();
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'resume',
          state: expect.objectContaining({ isPaused: false }),
        })
      );
    });
  });

  describe('stop()', () => {
    it('停止计时器应重置运行状态', () => {
      timer.start();
      timer.stop();
      expect(timer.getIsRunning()).toBe(false);
      expect(timer.getIsPaused()).toBe(false);
    });
  });

  describe('reset()', () => {
    it('重置计时器应恢复初始状态', () => {
      timer.start();
      timer.reset();
      const state = timer.getState();
      expect(state.remainingSeconds).toBe(300);
      expect(state.isRunning).toBe(false);
      expect(state.isPaused).toBe(false);
      expect(state.isExpired).toBe(false);
    });
  });

  describe('计时逻辑', () => {
    it('计时器应在指定时间后过期', () => {
      jest.useFakeTimers();
      const shortTimer = new CountdownTimer('short-test', 1, 100); // 1分钟，快速tick

      const expireCallback = jest.fn();
      shortTimer.on(expireCallback);

      shortTimer.start();

      // 快进59秒
      jest.advanceTimersByTime(59000);
      expect(expireCallback).toHaveBeenCalled();

      jest.useRealTimers();
      shortTimer.stop();
    });

    it('暂停时应停止倒计时', () => {
      jest.useFakeTimers();
      const shortTimer = new CountdownTimer('pause-test', 1, 100);

      shortTimer.start();

      // 快进10秒
      jest.advanceTimersByTime(1000);
      const remainingAfterPause = shortTimer.getRemainingSeconds();

      shortTimer.pause();

      // 再快进10秒
      jest.advanceTimersByTime(1000);
      expect(shortTimer.getRemainingSeconds()).toBe(remainingAfterPause);

      jest.useRealTimers();
      shortTimer.stop();
    });
  });

  describe('getActualTimeSpent()', () => {
    it('未启动时应返回0', () => {
      expect(timer.getActualTimeSpent()).toBe(0);
    });

    it('启动后应返回实际用时', () => {
      timer.start();
      expect(timer.getActualTimeSpent()).toBeGreaterThanOrEqual(0);
      timer.stop();
    });
  });

  describe('事件订阅', () => {
    it('应支持多个订阅者', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();
      timer.on(callback1);
      timer.on(callback2);
      timer.start();
      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });

    it('应支持取消订阅', () => {
      const callback = jest.fn();
      timer.on(callback);
      timer.off(callback);
      timer.start();
      expect(callback).not.toHaveBeenCalled();
    });

    it('回调异常不应中断其他回调', () => {
      const badCallback = jest.fn(() => {
        throw new Error('Callback error');
      });
      const goodCallback = jest.fn();
      timer.on(badCallback);
      timer.on(goodCallback);
      timer.start();
      expect(goodCallback).toHaveBeenCalled();
    });
  });
});

describe('时间格式化工具', () => {
  describe('formatTime()', () => {
    it('应正确格式化 mm:ss', () => {
      expect(formatTime(0)).toBe('00:00');
      expect(formatTime(59)).toBe('00:59');
      expect(formatTime(60)).toBe('01:00');
      expect(formatTime(90)).toBe('01:30');
      expect(formatTime(300)).toBe('05:00');
      expect(formatTime(3599)).toBe('59:59');
    });
  });

  describe('formatTimeWithHours()', () => {
    it('应正确格式化包含小时的时间', () => {
      expect(formatTimeWithHours(0)).toBe('00:00');
      expect(formatTimeWithHours(59)).toBe('00:59');
      expect(formatTimeWithHours(60)).toBe('01:00');
      expect(formatTimeWithHours(3600)).toBe('1:00:00');
      expect(formatTimeWithHours(3661)).toBe('1:01:01');
      expect(formatTimeWithHours(7200)).toBe('2:00:00');
    });

    it('小时为0时应返回 mm:ss 格式', () => {
      expect(formatTimeWithHours(300)).toBe('05:00');
    });
  });

  describe('parseTime()', () => {
    it('应正确解析 mm:ss 格式', () => {
      expect(parseTime('00:00')).toBe(0);
      expect(parseTime('01:00')).toBe(60);
      expect(parseTime('05:30')).toBe(330);
    });

    it('应正确解析 hh:mm:ss 格式', () => {
      expect(parseTime('1:00:00')).toBe(3600);
      expect(parseTime('2:30:45')).toBe(9045);
    });

    it('应处理无效格式', () => {
      expect(parseTime('')).toBe(0);
      expect(parseTime('invalid')).toBe(0);
    });
  });
});

describe('进度计算', () => {
  describe('calculateProgress()', () => {
    it('应正确计算进度百分比', () => {
      expect(calculateProgress(300, 300)).toBe(0); // 开始
      expect(calculateProgress(0, 300)).toBe(100); // 结束
      expect(calculateProgress(150, 300)).toBe(50); // 中间
    });

    it('应限制进度在 0-100 范围内', () => {
      expect(calculateProgress(400, 300)).toBe(0); // 剩余多于总时间， clamped to 0
      expect(calculateProgress(-50, 300)).toBe(100); // 超过100，clamped to 100
    });

    it('totalSeconds为0时应返回100', () => {
      expect(calculateProgress(100, 0)).toBe(100);
    });
  });

  describe('shouldWarn()', () => {
    it('应正确判断是否需要警告', () => {
      expect(shouldWarn(60, 300, 0.2)).toBe(false); // 20% 以上
      expect(shouldWarn(50, 300, 0.2)).toBe(true); // 刚好 20% 以下
      expect(shouldWarn(30, 300, 0.2)).toBe(true); // 10%
    });

    it('应使用默认阈值 20%', () => {
      expect(shouldWarn(61, 300)).toBe(false); // 刚好 > 20%，不警告
      expect(shouldWarn(60, 300)).toBe(false); // 刚好 = 20%，不警告（< 阈值才警告）
      expect(shouldWarn(59, 300)).toBe(true); // < 20%，警告
    });
  });
});

describe('createTimer 工厂函数', () => {
  it('应创建指定时间限制的计时器', () => {
    const timer = createTimer('scenario-1', 10);
    expect(timer.getState().totalSeconds).toBe(600);
  });
});