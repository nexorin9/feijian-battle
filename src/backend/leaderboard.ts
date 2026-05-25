/**
 * 排行榜系统
 * 实现科室/个人赛季积分排行榜
 */

import * as fs from 'fs';
import * as path from 'path';
import { LeaderboardEntry } from '../shared/types';

const LEADERBOARD_FILE = 'leaderboard.json';

/**
 * 获取排行榜文件路径
 */
function getLeaderboardFilePath(): string {
  return path.resolve(process.cwd(), LEADERBOARD_FILE);
}

/**
 * 从文件加载排行榜数据
 */
function loadLeaderboardFromFile(): LeaderboardEntry[] {
  const filePath = getLeaderboardFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as LeaderboardEntry[];
    }
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
  }
  return [];
}

/**
 * 保存排行榜数据到文件
 */
function saveLeaderboardToFile(entries: LeaderboardEntry[]): void {
  const filePath = getLeaderboardFilePath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(entries, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save leaderboard:', error);
  }
}

/**
 * 内存中的排行榜缓存
 */
let leaderboardCache: LeaderboardEntry[] | null = null;

/**
 * 获取当前赛季标识
 */
function getCurrentSeason(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  return `${year}_Q${quarter}`;
}

/**
 * 获取所有排行榜条目
 */
function getAllEntries(): LeaderboardEntry[] {
  if (leaderboardCache === null) {
    leaderboardCache = loadLeaderboardFromFile();
  }
  return leaderboardCache;
}

/**
 * 根据ID查找条目
 */
function findEntry(odId: string, season?: string): LeaderboardEntry | undefined {
  const entries = getAllEntries();
  const currentSeason = season || getCurrentSeason();
  return entries.find(e => e.odId === odId && e.season === currentSeason);
}

/**
 * 计算赛季积分规则
 * @param baseScore 基础得分（0-100）
 * @param difficulty 难度系数
 * @param isWin 是否胜利（得分>=60）
 * @param currentStreak 当前连胜数
 * @returns 赛季积分
 */
export function calculateSeasonScore(
  baseScore: number,
  difficulty: number,
  isWin: boolean,
  currentStreak: number
): number {
  // 基础分：得分 * 难度加成
  const difficultyBonus = 1 + difficulty;
  const basePoints = Math.floor(baseScore * difficultyBonus);

  // 胜利奖励：得分>=60时给予额外积分
  const winBonus = isWin ? Math.floor(basePoints * 0.2) : 0;

  // 连胜奖励：每连续胜利一次增加10%积分，上限50%
  const streakMultiplier = Math.min(1 + currentStreak * 0.1, 1.5);
  const streakBonus = isWin ? Math.floor((basePoints + winBonus) * (streakMultiplier - 1)) : 0;

  return basePoints + winBonus + streakBonus;
}

/**
 * 添加得分
 */
export function addScore(
  odId: string,
  name: string,
  score: number,
  difficulty: number = 0.5,
  expired: boolean = false
): LeaderboardEntry {
  const entries = getAllEntries();
  const currentSeason = getCurrentSeason();

  // 查找现有条目
  let entry = findEntry(odId, currentSeason);

  // 判断是否胜利（得分>=60且未超时）
  const isWin = score >= 60 && !expired;

  // 计算连胜
  let currentStreak = entry?.currentStreak || 0;
  if (isWin) {
    currentStreak = currentStreak + 1;
  } else {
    currentStreak = 0;
  }

  // 计算赛季积分
  const seasonScore = calculateSeasonScore(score, difficulty, isWin, currentStreak);

  if (entry) {
    // 更新现有条目
    entry.totalScore += seasonScore;
    entry.gamesPlayed += 1;
    entry.winRate = Math.round(((entry.winRate * (entry.gamesPlayed - 1)) + (isWin ? 100 : 0)) / entry.gamesPlayed);
    entry.currentStreak = currentStreak;
    entry.bestStreak = Math.max(entry.bestStreak, currentStreak);
  } else {
    // 创建新条目
    entry = {
      odId,
      name,
      totalScore: seasonScore,
      gamesPlayed: 1,
      winRate: isWin ? 100 : 0,
      currentStreak,
      bestStreak: currentStreak,
      season: currentSeason,
    };
    entries.push(entry);
  }

  leaderboardCache = entries;
  saveLeaderboardToFile(entries);

  return entry;
}

/**
 * 获取排行榜前N名
 */
export function getTopN(n: number = 10): LeaderboardEntry[] {
  const entries = getAllEntries();
  const currentSeason = getCurrentSeason();

  // 筛选当前赛季，按总积分降序排列
  const seasonEntries = entries
    .filter(e => e.season === currentSeason)
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, n);

  return seasonEntries;
}

/**
 * 获取用户排名
 */
export function getRank(odId: string): number {
  const entries = getAllEntries();
  const currentSeason = getCurrentSeason();

  const seasonEntries = entries
    .filter(e => e.season === currentSeason)
    .sort((a, b) => b.totalScore - a.totalScore);

  const index = seasonEntries.findIndex(e => e.odId === odId);
  return index === -1 ? -1 : index + 1;
}

/**
 * 获取当前赛季所有条目
 */
export function getSeasonLeaderboard(): LeaderboardEntry[] {
  const entries = getAllEntries();
  const currentSeason = getCurrentSeason();

  return entries
    .filter(e => e.season === currentSeason)
    .sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * 重置排行榜（仅保留当前赛季）
 */
export function resetLeaderboard(): void {
  leaderboardCache = [];
  saveLeaderboardToFile([]);
}

/**
 * 清理旧赛季数据
 */
export function cleanOldSeasons(keepSeasons: number = 4): number {
  const entries = getAllEntries();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentQuarter = Math.ceil(currentMonth / 3);

  // 计算需要保留的最早赛季
  const seasonsToKeep = new Set<string>();
  for (let i = 0; i < keepSeasons; i++) {
    let year = currentYear;
    let quarter = currentQuarter - i;
    while (quarter <= 0) {
      quarter += 4;
      year -= 1;
    }
    seasonsToKeep.add(`${year}_Q${quarter}`);
  }

  const filtered = entries.filter(e => seasonsToKeep.has(e.season));
  const removed = entries.length - filtered.length;

  leaderboardCache = filtered;
  saveLeaderboardToFile(filtered);

  return removed;
}

/**
 * 验证排行榜条目
 */
export function validateLeaderboardEntry(entry: LeaderboardEntry): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!entry.odId) {
    errors.push('Entry ID is required');
  }

  if (!entry.name) {
    errors.push('Name is required');
  }

  if (typeof entry.totalScore !== 'number' || entry.totalScore < 0) {
    errors.push('Total score must be a non-negative number');
  }

  if (typeof entry.gamesPlayed !== 'number' || entry.gamesPlayed < 0) {
    errors.push('Games played must be a non-negative number');
  }

  if (typeof entry.winRate !== 'number' || entry.winRate < 0 || entry.winRate > 100) {
    errors.push('Win rate must be between 0 and 100');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}