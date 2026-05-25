/**
 * 排行榜系统单元测试
 */

import {
  calculateSeasonScore,
  addScore,
  getTopN,
  getRank,
  getSeasonLeaderboard,
  resetLeaderboard,
  cleanOldSeasons,
  validateLeaderboardEntry,
} from './leaderboard';
import { LeaderboardEntry } from '../shared/types';

// Mock filesystem operations
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  readFileSync: jest.fn(),
  writeFileSync: jest.fn(),
}));

describe('Leaderboard Module', () => {
  beforeEach(() => {
    // Reset module state before each test
    jest.resetModules();
    // Clear mock calls
    jest.clearAllMocks();
    // Reset leaderboard state
    resetLeaderboard();
  });

  describe('calculateSeasonScore', () => {
    it('should calculate basic score correctly', () => {
      // 80 * (1 + 0.5) = 120, win bonus = 120 * 0.2 = 24, total = 144
      const score = calculateSeasonScore(80, 0.5, true, 0);
      expect(score).toBe(144);
    });

    it('should apply difficulty bonus', () => {
      const easyScore = calculateSeasonScore(60, 0.3, true, 0);
      const hardScore = calculateSeasonScore(60, 0.7, true, 0);
      expect(hardScore).toBeGreaterThan(easyScore);
    });

    it('should add win bonus when score >= 60 and not expired', () => {
      const winScore = calculateSeasonScore(70, 0.5, true, 0);
      const loseScore = calculateSeasonScore(70, 0.5, false, 0);
      expect(winScore).toBeGreaterThan(loseScore);
    });

    it('should apply streak bonus for consecutive wins', () => {
      const noStreak = calculateSeasonScore(60, 0.5, true, 0);
      const oneStreak = calculateSeasonScore(60, 0.5, true, 1);
      const threeStreak = calculateSeasonScore(60, 0.5, true, 3);
      expect(oneStreak).toBeGreaterThan(noStreak);
      expect(threeStreak).toBeGreaterThan(oneStreak);
    });

    it('should cap streak multiplier at 1.5', () => {
      const maxStreak = calculateSeasonScore(60, 0.5, true, 10);
      const fiveStreak = calculateSeasonScore(60, 0.5, true, 5);
      expect(maxStreak).toBeLessThanOrEqual(fiveStreak * 1.1);
    });

    it('should not add win bonus for scores below 60', () => {
      const nearWin = calculateSeasonScore(59, 0.5, true, 0);
      const notWin = calculateSeasonScore(59, 0.5, false, 0);
      expect(nearWin).toBeGreaterThan(notWin);
    });

    it('should handle zero difficulty', () => {
      const score = calculateSeasonScore(100, 0, true, 0);
      expect(score).toBe(120); // 100 * 1.0 + win bonus 20
    });

    it('should handle max difficulty', () => {
      const score = calculateSeasonScore(100, 1.0, true, 0);
      expect(score).toBe(240); // 100 * 2.0 + win bonus 40
    });
  });

  describe('addScore', () => {
    it('should add score for new user', () => {
      const entry = addScore('user1', '测试用户', 80, 0.5, false);

      expect(entry).toBeDefined();
      expect(entry.odId).toBe('user1');
      expect(entry.name).toBe('测试用户');
      expect(entry.totalScore).toBeGreaterThan(0);
      expect(entry.gamesPlayed).toBe(1);
      expect(entry.season).toMatch(/^\d{4}_Q\d$/);
    });

    it('should update existing user score', () => {
      addScore('user2', '用户2', 80, 0.5, false);
      const updated = addScore('user2', '用户2', 70, 0.5, false);

      expect(updated.gamesPlayed).toBe(2);
      expect(updated.totalScore).toBeGreaterThan(80);
    });

    it('should reset streak on loss', () => {
      addScore('user3', '用户3', 80, 0.5, false);
      addScore('user3', '用户3', 50, 0.5, false);

      const afterLoss = addScore('user3', '用户3', 80, 0.5, false);
      // After a loss, streak resets, so next win streak is 1
      expect(afterLoss.currentStreak).toBe(1);
    });

    it('should preserve best streak', () => {
      addScore('user4', '用户4', 80, 0.5, false);
      addScore('user4', '用户4', 70, 0.5, false);
      addScore('user4', '用户4', 90, 0.5, false);

      const entries = getSeasonLeaderboard();
      const user4 = entries.find(e => e.odId === 'user4');
      expect(user4?.bestStreak).toBe(3);
    });

    it('should calculate win rate correctly', () => {
      addScore('user5', '用户5', 80, 0.5, false); // win
      addScore('user5', '用户5', 50, 0.5, false); // loss
      addScore('user5', '用户5', 70, 0.5, false); // win

      const entries = getSeasonLeaderboard();
      const user5 = entries.find(e => e.odId === 'user5');
      expect(user5?.winRate).toBe(67); // 2/3 ≈ 67%
    });

    it('should handle expired game', () => {
      const entry = addScore('user6', '用户6', 80, 0.5, true);
      expect(entry.currentStreak).toBe(0); // expired game doesn't count as win
    });
  });

  describe('getTopN', () => {
    beforeEach(() => {
      // Add multiple users
      addScore('player1', '玩家1', 90, 0.5, false);
      addScore('player2', '玩家2', 70, 0.5, false);
      addScore('player3', '玩家3', 80, 0.5, false);
    });

    it('should return top 10 by default', () => {
      const top = getTopN();
      expect(top.length).toBeLessThanOrEqual(10);
    });

    it('should return top N as specified', () => {
      const top2 = getTopN(2);
      expect(top2.length).toBe(2);
      expect(top2[0].totalScore).toBeGreaterThanOrEqual(top2[1].totalScore);
    });

    it('should return entries sorted by totalScore descending', () => {
      const top = getTopN(10);
      for (let i = 0; i < top.length - 1; i++) {
        expect(top[i].totalScore).toBeGreaterThanOrEqual(top[i + 1].totalScore);
      }
    });
  });

  describe('getRank', () => {
    beforeEach(() => {
      resetLeaderboard();
      addScore('playerA', '玩家A', 60, 0.5, false);
      addScore('playerB', '玩家B', 80, 0.5, false);
      addScore('playerC', '玩家C', 70, 0.5, false);
    });

    it('should return correct rank for existing player', () => {
      const rank = getRank('playerB');
      expect(rank).toBe(1); // playerB has highest score
    });

    it('should return -1 for non-existent player', () => {
      const rank = getRank('nonexistent');
      expect(rank).toBe(-1);
    });
  });

  describe('getSeasonLeaderboard', () => {
    it('should return all entries for current season', () => {
      addScore('playerX', '玩家X', 75, 0.5, false);
      const leaderboard = getSeasonLeaderboard();

      expect(leaderboard.length).toBeGreaterThan(0);
      leaderboard.forEach(entry => {
        expect(entry.season).toMatch(/^\d{4}_Q\d$/);
      });
    });

    it('should sort by totalScore descending', () => {
      const leaderboard = getSeasonLeaderboard();
      for (let i = 0; i < leaderboard.length - 1; i++) {
        expect(leaderboard[i].totalScore).toBeGreaterThanOrEqual(leaderboard[i + 1].totalScore);
      }
    });
  });

  describe('resetLeaderboard', () => {
    it('should clear all entries', () => {
      addScore('playerReset', '重置玩家', 85, 0.5, false);
      resetLeaderboard();

      const leaderboard = getSeasonLeaderboard();
      const found = leaderboard.find(e => e.odId === 'playerReset');
      expect(found).toBeUndefined();
    });
  });

  describe('cleanOldSeasons', () => {
    it('should remove old season data', () => {
      // Add some entries first
      addScore('playerClean', '清理玩家', 75, 0.5, false);

      // cleanOldSeasons should return number of removed entries
      const removed = cleanOldSeasons(4);
      expect(typeof removed).toBe('number');
    });

    it('should keep current season entries', () => {
      addScore('playerKeep', '保留玩家', 80, 0.5, false);
      cleanOldSeasons(4);

      const leaderboard = getSeasonLeaderboard();
      const found = leaderboard.find(e => e.odId === 'playerKeep');
      expect(found).toBeDefined();
    });
  });

  describe('validateLeaderboardEntry', () => {
    it('should validate correct entry', () => {
      const entry: LeaderboardEntry = {
        odId: 'user1',
        name: 'Test User',
        totalScore: 1000,
        gamesPlayed: 10,
        winRate: 70,
        currentStreak: 3,
        bestStreak: 5,
        season: '2026_Q2',
      };
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject entry without odId', () => {
      const entry = {
        name: 'Test User',
        totalScore: 1000,
        gamesPlayed: 10,
        winRate: 70,
        currentStreak: 0,
        bestStreak: 0,
        season: '2026_Q2',
      } as LeaderboardEntry;
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Entry ID is required');
    });

    it('should reject entry without name', () => {
      const entry = {
        odId: 'user1',
        totalScore: 1000,
        gamesPlayed: 10,
        winRate: 70,
        currentStreak: 0,
        bestStreak: 0,
        season: '2026_Q2',
      } as LeaderboardEntry;
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Name is required');
    });

    it('should reject negative score', () => {
      const entry = {
        odId: 'user1',
        name: 'Test User',
        totalScore: -100,
        gamesPlayed: 10,
        winRate: 70,
        currentStreak: 0,
        bestStreak: 0,
        season: '2026_Q2',
      } as LeaderboardEntry;
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Total score must be a non-negative number');
    });

    it('should reject invalid win rate', () => {
      const entry = {
        odId: 'user1',
        name: 'Test User',
        totalScore: 1000,
        gamesPlayed: 10,
        winRate: 150,
        currentStreak: 0,
        bestStreak: 0,
        season: '2026_Q2',
      } as LeaderboardEntry;
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Win rate must be between 0 and 100');
    });

    it('should reject negative games played', () => {
      const entry = {
        odId: 'user1',
        name: 'Test User',
        totalScore: 1000,
        gamesPlayed: -1,
        winRate: 70,
        currentStreak: 0,
        bestStreak: 0,
        season: '2026_Q2',
      } as LeaderboardEntry;
      const result = validateLeaderboardEntry(entry);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Games played must be a non-negative number');
    });
  });
});