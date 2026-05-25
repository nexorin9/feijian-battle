/**
 * 历史记录管理模块单元测试
 */

import {
  saveGameRecord,
  getHistory,
  getHistoryByUser,
  getHistoryByDepartment,
  getHistoryStats,
  clearHistory,
  pruneHistory,
  validateGameRecord,
} from './history';
import { GameRecord, RuleCategory, Difficulty } from '../shared/types';

// Mock fs module
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  readFileSync: jest.fn(),
  writeFileSync: jest.fn(),
}));

import * as fs from 'fs';

const mockFs = fs as jest.Mocked<typeof fs>;

describe('history module', () => {
  const testRecord: GameRecord = {
    id: 'test-record-1',
    scenarioId: 'test-scenario-1',
    scenarioName: '测试场景',
    score: 85,
    completedAt: new Date('2026-05-26T10:00:00Z'),
    timeSpent: 15,
    expired: false,
    userId: 'user-1',
    department: '医保办',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockFs.existsSync.mockReturnValue(false);
    mockFs.readFileSync.mockReturnValue('[]');
    mockFs.writeFileSync.mockImplementation(() => {});
    // Clear internal cache
    clearHistory();
  });

  describe('saveGameRecord', () => {
    it('should save a game record', () => {
      saveGameRecord(testRecord);
      expect(mockFs.writeFileSync).toHaveBeenCalled();
    });

    it('should add record to beginning of history', () => {
      // First save
      saveGameRecord(testRecord);
      // Second save with different id
      saveGameRecord({ ...testRecord, id: 'test-record-2', score: 90 });

      const history = getHistory(10);
      expect(history.length).toBe(2);
      expect(history[0].id).toBe('test-record-2');
    });

    it('should set completedAt if not provided', () => {
      const recordWithoutDate = { ...testRecord, completedAt: undefined as unknown as Date };
      saveGameRecord(recordWithoutDate);

      const history = getHistory(1);
      expect(history[0].completedAt).toBeInstanceOf(Date);
    });

    it('should limit history to 1000 records', () => {
      // Create more than 1000 records
      for (let i = 0; i < 1005; i++) {
        saveGameRecord({ ...testRecord, id: `record-${i}`, score: i % 100 });
      }

      const history = getHistory(2000);
      expect(history.length).toBe(1000);
    });
  });

  describe('getHistory', () => {
    it('should return empty array when no history', () => {
      const history = getHistory(10);
      expect(history).toEqual([]);
    });

    it('should return limited history', () => {
      saveGameRecord(testRecord);
      saveGameRecord({ ...testRecord, id: 'record-2' });
      saveGameRecord({ ...testRecord, id: 'record-3' });

      const history = getHistory(2);
      expect(history.length).toBe(2);
    });
  });

  describe('getHistoryByUser', () => {
    it('should filter by userId', () => {
      saveGameRecord(testRecord);
      saveGameRecord({ ...testRecord, id: 'record-2', userId: 'user-2' });

      const history = getHistoryByUser('user-1', 10);
      expect(history.length).toBe(1);
      expect(history[0].userId).toBe('user-1');
    });
  });

  describe('getHistoryByDepartment', () => {
    it('should filter by department', () => {
      saveGameRecord(testRecord);
      saveGameRecord({ ...testRecord, id: 'record-2', department: '医务科' });

      const history = getHistoryByDepartment('医保办', 10);
      expect(history.length).toBe(1);
      expect(history[0].department).toBe('医保办');
    });
  });

  describe('getHistoryStats', () => {
    it('should return empty stats when no history', () => {
      const stats = getHistoryStats();
      expect(stats.totalGames).toBe(0);
      expect(stats.totalTimeSpent).toBe(0);
      expect(stats.averageScore).toBe(0);
    });

    it('should calculate correct stats', () => {
      saveGameRecord(testRecord);
      saveGameRecord({ ...testRecord, id: 'record-2', score: 75, timeSpent: 20, expired: true });

      const stats = getHistoryStats();
      expect(stats.totalGames).toBe(2);
      expect(stats.totalTimeSpent).toBe(35);
      expect(stats.averageScore).toBe(80);
      expect(stats.expiredCount).toBe(1);
    });

    it('should count games by department', () => {
      saveGameRecord(testRecord);
      saveGameRecord({ ...testRecord, id: 'record-2', department: '医保办' });
      saveGameRecord({ ...testRecord, id: 'record-3', department: '医务科' });

      const stats = getHistoryStats();
      expect(stats.byDepartment['医保办']).toBe(2);
      expect(stats.byDepartment['医务科']).toBe(1);
    });
  });

  describe('clearHistory', () => {
    it('should clear all history', () => {
      saveGameRecord(testRecord);
      clearHistory();

      const history = getHistory(10);
      expect(history).toEqual([]);
    });
  });

  describe('pruneHistory', () => {
    it('should remove old records keeping only specified count', () => {
      for (let i = 0; i < 10; i++) {
        saveGameRecord({ ...testRecord, id: `record-${i}`, score: i * 10 });
      }

      const removed = pruneHistory(5);
      expect(removed).toBe(5);

      const history = getHistory(10);
      expect(history.length).toBe(5);
    });
  });

  describe('validateGameRecord', () => {
    it('should validate a correct record', () => {
      const result = validateGameRecord(testRecord);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should reject record without id', () => {
      const record = { ...testRecord, id: '' };
      const result = validateGameRecord(record);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Record ID is required');
    });

    it('should reject record without scenarioId', () => {
      const record = { ...testRecord, scenarioId: '' };
      const result = validateGameRecord(record);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Scenario ID is required');
    });

    it('should reject invalid score', () => {
      const record = { ...testRecord, score: 150 };
      const result = validateGameRecord(record);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Score must be a number between 0 and 100');
    });

    it('should reject negative timeSpent', () => {
      const record = { ...testRecord, timeSpent: -5 };
      const result = validateGameRecord(record);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Time spent must be a non-negative number');
    });
  });
});