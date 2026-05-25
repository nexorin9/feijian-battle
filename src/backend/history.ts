/**
 * 历史记录管理模块
 * 管理游戏历史记录的存储和查询
 */

import * as fs from 'fs';
import * as path from 'path';
import { GameRecord } from '../shared/types';

const HISTORY_FILE = 'game-history.json';

/**
 * 获取历史记录文件路径
 */
function getHistoryFilePath(): string {
  return path.resolve(process.cwd(), HISTORY_FILE);
}

/**
 * 从文件加载历史记录
 */
function loadHistoryFromFile(): GameRecord[] {
  const filePath = getHistoryFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      const records = JSON.parse(data) as GameRecord[];
      return records.map(record => ({
        ...record,
        completedAt: new Date(record.completedAt),
      }));
    }
  } catch (error) {
    console.error('Failed to load history:', error);
  }
  return [];
}

/**
 * 保存历史记录到文件
 */
function saveHistoryToFile(records: GameRecord[]): void {
  const filePath = getHistoryFilePath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(records, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save history:', error);
  }
}

/**
 * 内存中的历史记录缓存
 */
let historyCache: GameRecord[] | null = null;

/**
 * 获取所有历史记录
 */
function getAllHistory(): GameRecord[] {
  if (historyCache === null) {
    historyCache = loadHistoryFromFile();
  }
  return historyCache;
}

/**
 * 保存游戏记录
 */
export function saveGameRecord(record: GameRecord): void {
  const history = getAllHistory();

  // 确保记录有完成时间
  const completeRecord: GameRecord = {
    ...record,
    completedAt: record.completedAt || new Date(),
  };

  // 添加到历史记录开头
  history.unshift(completeRecord);

  // 限制历史记录数量（最多保存1000条）
  if (history.length > 1000) {
    history.splice(1000);
  }

  historyCache = history;
  saveHistoryToFile(history);
}

/**
 * 获取历史记录
 */
export function getHistory(limit: number = 10): GameRecord[] {
  const history = getAllHistory();
  return history.slice(0, limit);
}

/**
 * 根据用户ID获取历史记录
 */
export function getHistoryByUser(userId: string, limit: number = 10): GameRecord[] {
  const history = getAllHistory();
  const filtered = history.filter(r => r.userId === userId);
  return filtered.slice(0, limit);
}

/**
 * 根据科室获取历史记录
 */
export function getHistoryByDepartment(department: string, limit: number = 10): GameRecord[] {
  const history = getAllHistory();
  const filtered = history.filter(r => r.department === department);
  return filtered.slice(0, limit);
}

/**
 * 获取历史记录统计
 */
export function getHistoryStats(): {
  totalGames: number;
  totalTimeSpent: number;
  averageScore: number;
  expiredCount: number;
  byDepartment: Record<string, number>;
} {
  const history = getAllHistory();

  if (history.length === 0) {
    return {
      totalGames: 0,
      totalTimeSpent: 0,
      averageScore: 0,
      expiredCount: 0,
      byDepartment: {},
    };
  }

  const totalTimeSpent = history.reduce((sum, r) => sum + r.timeSpent, 0);
  const averageScore = history.reduce((sum, r) => sum + r.score, 0) / history.length;
  const expiredCount = history.filter(r => r.expired).length;

  const byDepartment: Record<string, number> = {};
  for (const record of history) {
    if (record.department) {
      byDepartment[record.department] = (byDepartment[record.department] || 0) + 1;
    }
  }

  return {
    totalGames: history.length,
    totalTimeSpent,
    averageScore: Math.round(averageScore * 10) / 10,
    expiredCount,
    byDepartment,
  };
}

/**
 * 清除所有历史记录
 */
export function clearHistory(): void {
  historyCache = [];
  saveHistoryToFile([]);
}

/**
 * 清除旧的历史记录（保留最近的N条）
 */
export function pruneHistory(keepCount: number = 100): number {
  const history = getAllHistory();
  const pruned = history.slice(0, keepCount);
  const removed = history.length - pruned.length;

  historyCache = pruned;
  saveHistoryToFile(pruned);

  return removed;
}

/**
 * 验证游戏记录
 */
export function validateGameRecord(record: GameRecord): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!record.id) {
    errors.push('Record ID is required');
  }

  if (!record.scenarioId) {
    errors.push('Scenario ID is required');
  }

  if (typeof record.score !== 'number' || record.score < 0 || record.score > 100) {
    errors.push('Score must be a number between 0 and 100');
  }

  if (typeof record.timeSpent !== 'number' || record.timeSpent < 0) {
    errors.push('Time spent must be a non-negative number');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}