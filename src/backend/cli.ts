/**
 * 命令行客户端
 * 支持场景选择、材料准备、计时器操作、结果查询
 */

import * as readline from 'readline';
import {
  Difficulty,
  InspectionScenario,
  PreparationState,
  ScoreResult,
  DeficiencyReport,
  Rule,
  PreparationItem,
} from '../shared/types';
import { randomScenarioGenerator } from './scenario-engine';
import { calculateScore } from './scoring-engine';
import { generateDeficiencyReport, formatDeficiencyReport } from './deficiency-report';
import { CountdownTimer, formatTime, formatTimeWithHours, createTimer } from './timer';
import { gameSessionManager, GameState } from './game-state';

/** CLI 命令类型 */
export type CLICommand = 'new-game' | 'submit' | 'report' | 'list' | 'replay' | 'help' | 'quit';

/** 游戏模式 */
export enum GameMode {
  INTERACTIVE = 'interactive',
  AUTO = 'auto',
}

/** CLI 配置 */
export interface CLICONFIG {
  mode: GameMode;
  difficulty?: Difficulty;
  scenarioId?: string;
  autoSubmit?: boolean;
  timeLimit?: number;
}

/** 历史记录存储 */
interface GameHistory {
  records: GameRecord[];
}

interface GameRecord {
  id: string;
  scenarioId: string;
  scenarioName: string;
  score: number;
  completedAt: Date;
  timeSpent: number;
  expired: boolean;
}

const historyStore: GameHistory = {
  records: [],
};

/**
 * 保存游戏记录
 */
function saveGameRecord(
  scenarioId: string,
  scenarioName: string,
  score: number,
  timeSpent: number,
  expired: boolean
): void {
  const record: GameRecord = {
    id: `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    scenarioId,
    scenarioName,
    score,
    completedAt: new Date(),
    timeSpent,
    expired,
  };
  historyStore.records.push(record);
  console.log('\n📁 游戏记录已保存');
}

/**
 * 获取历史记录
 */
function getHistory(limit: number = 10): GameRecord[] {
  return historyStore.records.slice(-limit).reverse();
}

/**
 * 显示历史记录
 */
function showHistory(): void {
  const records = getHistory();
  if (records.length === 0) {
    console.log('\n📭 暂无历史记录');
    return;
  }

  console.log('\n========== 历史记录 ==========');
  records.forEach((record, index) => {
    const status = record.expired ? '⏰ 超时' : '✅ 完成';
    const scoreColor = record.score >= 80 ? '🟢' : record.score >= 60 ? '🟡' : '🔴';
    console.log(
      `${index + 1}. ${record.scenarioName} ${status} ${scoreColor}得分:${record.score}分 用时:${record.timeSpent}分钟`
    );
  });
  console.log('================================\n');
}

/**
 * 创建交互式输入接口
 */
function createInterface(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * 等待用户按键继续
 */
function waitForKey(question: string = '按回车继续...'): Promise<void> {
  return new Promise((resolve) => {
    const rl = createInterface();
    rl.question(question, () => {
      rl.close();
      resolve();
    });
  });
}

/**
 * 显示欢迎信息
 */
function showWelcome(): void {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        🏥 飞检备战擂 - 医保飞行检查规则演练沙盘 🏥          ║
║                                                            ║
║   模拟医保飞检场景，在限定时间内准备材料，系统评分          ║
║   并输出备战不足清单。适合医保办/医务科培训自评。           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
}

/**
 * 显示帮助信息
 */
function showHelp(): void {
  console.log(`
========== 可用命令 ==========
new-game    - 开始新游戏
submit      - 提交准备项（需先有进行中的游戏）
report      - 查看上次游戏报告
list        - 查看历史记录
replay      - 回放历史游戏
help        - 显示此帮助
quit        - 退出程序
==============================
  `);
}

/**
 * 选择难度级别
 */
async function selectDifficulty(rl: readline.Interface): Promise<Difficulty> {
  console.log('\n请选择难度级别：');
  console.log('1. 简单 (EASY)   - 更多时间，更少规则');
  console.log('2. 中等 (MEDIUM) - 平衡模式');
  console.log('3. 困难 (HARD)   - 更少时间，更多规则');

  return new Promise((resolve) => {
    rl.question('\n请输入选项 (1-3): ', (answer) => {
      rl.close();
      switch (answer.trim()) {
        case '1':
          resolve(Difficulty.EASY);
        case '3':
          resolve(Difficulty.HARD);
        default:
          resolve(Difficulty.MEDIUM);
      }
    });
  });
}

/**
 * 生成新场景
 */
async function generateNewScenario(difficulty?: Difficulty): Promise<InspectionScenario> {
  if (!difficulty) {
    const rl = createInterface();
    difficulty = await selectDifficulty(rl);
  }

  const scenario = randomScenarioGenerator(difficulty);
  console.log(`\n🎲 已生成新场景：${scenario.name}`);
  console.log(`   难度: ${scenario.difficulty}`);
  console.log(`   规则数: ${scenario.rules.length}`);
  console.log(`   时间限制: ${scenario.timeLimit} 分钟`);
  console.log(`   适用科室: ${scenario.applicableDepartments.join(', ')}`);
  console.log(`\n📋 场景描述: ${scenario.description}`);

  return scenario;
}

/**
 * 显示场景规则详情
 */
function showScenarioDetails(scenario: InspectionScenario): void {
  console.log('\n========== 场景规则详情 ==========');
  scenario.rules.forEach((rule, index) => {
    console.log(`\n${index + 1}. ${rule.name} [${rule.category}]`);
    console.log(`   科室: ${rule.department}`);
    console.log(`   严重程度: ${'⭐'.repeat(rule.severity)}`);
    console.log(`   准备项: ${rule.preparationItems.length} 项`);

    rule.preparationItems.forEach((item, itemIndex) => {
      const requiredTag = item.required ? ' [必做]' : ' [可选]';
      console.log(`      ${itemIndex + 1}. ${item.name}${requiredTag}`);
      console.log(`         ${item.description}`);
    });
  });
  console.log('\n==================================\n');
}

/**
 * 交互式准备项选择
 */
async function selectPreparations(
  rl: readline.Interface,
  scenario: InspectionScenario
): Promise<PreparationState[]> {
  const preparations: PreparationState[] = [];
  const allItems: { rule: Rule; item: PreparationItem }[] = [];

  // 收集所有准备项
  scenario.rules.forEach((rule) => {
    rule.preparationItems.forEach((item) => {
      allItems.push({ rule, item });
    });
  });

  console.log('\n========== 材料准备 ==========');
  console.log(`场景: ${scenario.name}`);
  console.log(`总准备项: ${allItems.length} 项`);
  console.log('\n请逐项选择是否已完成（y/n）');
  console.log('（直接回车表示跳过，可稍后补做）\n');

  for (let i = 0; i < allItems.length; i++) {
    const { rule, item } = allItems[i];
    const requiredTag = item.required ? '⭐' : '  ';

    const answer = await new Promise<string>((resolve) => {
      const itemRl = createInterface();
      itemRl.question(
        `${requiredTag} ${i + 1}. ${item.name}\n   ${item.description}\n   (y/n): `,
        (ans) => {
          itemRl.close();
          resolve(ans.trim().toLowerCase());
        }
      );
    });

    if (answer === 'y' || answer === 'yes') {
      preparations.push({
        itemId: item.id,
        ruleId: rule.id,
        completed: true,
        completedAt: Date.now(),
      });
    } else {
      preparations.push({
        itemId: item.id,
        ruleId: rule.id,
        completed: false,
      });
    }
  }

  return preparations;
}

/**
 * 显示准备进度
 */
function showPreparationProgress(
  preparations: PreparationState[],
  scenario: InspectionScenario
): void {
  const totalItems = scenario.rules.reduce(
    (sum, rule) => sum + rule.preparationItems.length,
    0
  );
  const completedItems = preparations.filter((p) => p.completed).length;
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  console.log('\n-------- 准备进度 --------');
  console.log(`已完成: ${completedItems}/${totalItems} (${progress}%)`);

  // 按规则分组显示
  scenario.rules.forEach((rule) => {
    const ruleItems = rule.preparationItems.length;
    const completed = preparations.filter(
      (p) => p.ruleId === rule.id && p.completed
    ).length;
    const ruleProgress = ruleItems > 0 ? Math.round((completed / ruleItems) * 100) : 0;

    console.log(`  ${rule.name}: ${completed}/${ruleItems} (${ruleProgress}%)`);
  });
  console.log('----------------------------\n');
}

/**
 * 运行计时器
 */
async function runTimer(
  scenario: InspectionScenario,
  onTick?: (remaining: number) => void
): Promise<number> {
  const timer = new CountdownTimer(scenario.id, scenario.timeLimit);
  timer.start();

  return new Promise<number>((resolve) => {
    const interval = setInterval(() => {
      const state = timer.getState();
      if (state.isExpired) {
        clearInterval(interval);
        timer.stop();
        resolve(state.remainingSeconds);
      } else if (state.isPaused) {
        // 暂停时不处理
      } else {
        const remaining = state.remainingSeconds;
        if (onTick) {
          onTick(remaining);
        }

        // 每秒更新显示
        process.stdout.write(`\r⏱️  剩余时间: ${formatTimeWithHours(remaining)}  `);
      }
    }, 1000);

    // 监听超时
    timer.on((event) => {
      if (event.type === 'expire') {
        clearInterval(interval);
        console.log('\n\n⏰ 时间到！游戏结束！');
        resolve(0);
      }
    });
  });
}

/**
 * 显示评分结果
 */
function showScoreResult(score: ScoreResult, expired: boolean): void {
  const status = expired ? '⏰ 超时' : '✅ 完成';
  const scoreColor =
    score.totalScore >= 80 ? '🟢' : score.totalScore >= 60 ? '🟡' : '🔴';

  console.log(`
╔════════════════════════════════════════════════════════════╗
║                    📊 游戏结果                           ║
╠════════════════════════════════════════════════════════════╣
║  ${status}  总得分: ${scoreColor} ${score.totalScore} 分                    ║
╠════════════════════════════════════════════════════════════╣
║  完整度得分: ${score.completenessScore} 分 (${score.completedCount}/${score.totalCount}项)    ║
║  时效性得分: ${score.timelinessScore} 分                              ║
║  用时: ${score.timeSpent} 分钟 / ${score.timeLimit} 分钟                          ║
╚════════════════════════════════════════════════════════════╝
  `);

  // 显示各规则得分
  if (score.ruleScores && score.ruleScores.length > 0) {
    console.log('\n---------- 各规则得分 ----------');
    score.ruleScores.forEach((rs) => {
      const ruleScoreColor =
        rs.score >= 80 ? '🟢' : rs.score >= 60 ? '🟡' : '🔴';
      console.log(
        `  ${rs.ruleName}: ${ruleScoreColor} ${rs.score}分 (${rs.completedItems}/${rs.totalItems}项)`
      );
    });
    console.log('--------------------------------\n');
  }
}

/**
 * 显示备战不足报告
 */
function showDeficiencyReport(report: DeficiencyReport): void {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║              📋 备战不足清单                             ║
╠════════════════════════════════════════════════════════════╣
║  场景: ${report.scenarioId.substring(0, 20)}...                       ║
║  生成时间: ${report.generatedAt.toLocaleString()}  ║
╚════════════════════════════════════════════════════════════╝
  `);

  if (report.deficiencyItems && report.deficiencyItems.length > 0) {
    console.log('\n---------- 不足项列表 ----------');
    report.deficiencyItems.forEach((item, index) => {
      const priorityTag = item.priority <= 3 ? '🔴' : item.priority <= 6 ? '🟡' : '🟢';
      console.log(
        `\n${priorityTag} 优先级${item.priority}: ${item.ruleName} - ${item.missedItem.name}`
      );
      console.log(`   遗漏原因: ${item.reason}`);
      console.log(`   建议行动: ${item.recommendedAction}`);
    });
    console.log('\n--------------------------------\n');
  } else {
    console.log('\n🎉 全部准备项均已通过！无不足项。\n');
  }

  if (report.overallRecommendation) {
    console.log('---------- 总体改进建议 ----------');
    console.log(` ${report.overallRecommendation}`);
    console.log('--------------------------------\n');
  }
}

/**
 * 显示文本格式报告
 */
function showTextReport(report: DeficiencyReport): void {
  const text = formatDeficiencyReport(report);
  console.log('\n' + text);
}

/**
 * 自动准备模式（用于测试/演示）
 */
async function autoPrepare(scenario: InspectionScenario): Promise<PreparationState[]> {
  const preparations: PreparationState[] = [];

  scenario.rules.forEach((rule) => {
    rule.preparationItems.forEach((item) => {
      // 随机决定是否完成（70%概率完成）
      const completed = Math.random() < 0.7;
      preparations.push({
        itemId: item.id,
        ruleId: rule.id,
        completed,
        completedAt: completed ? Date.now() : undefined,
      });
    });
  });

  return preparations;
}

/**
 * 运行交互式游戏
 */
async function runInteractiveGame(): Promise<void> {
  showWelcome();

  // 生成新场景
  const scenario = await generateNewScenario();

  // 显示规则详情
  const rl = createInterface();
  await waitForKey('\n按回车查看规则详情...');
  showScenarioDetails(scenario);

  await waitForKey('按回车开始准备材料...\n');
  rl.close();

  // 交互式准备项选择
  const preparations = await selectPreparations(createInterface(), scenario);

  // 显示准备进度
  showPreparationProgress(preparations, scenario);

  // 运行计时器
  console.log('\n⏱️  准备计时开始...');
  const timeSpent = await runTimer(scenario);

  // 计算评分
  const scoreResult = calculateScore(
    preparations,
    scenario.rules,
    timeSpent / 60,
    scenario.timeLimit
  );

  // 显示评分结果
  const expired = timeSpent <= 0;
  showScoreResult(scoreResult, expired);

  // 保存记录
  saveGameRecord(scenario.id, scenario.name, scoreResult.totalScore, timeSpent / 60, expired);

  // 生成并显示报告
  const report = generateDeficiencyReport(scoreResult, scenario);
  showDeficiencyReport(report);

  // 等待用户查看
  await waitForKey('\n按回车返回主菜单...');
}

/**
 * 运行自动游戏（演示模式）
 */
async function runAutoGame(): Promise<void> {
  console.log('\n🚀 启动自动演示模式...\n');

  const difficulty = Difficulty.MEDIUM;
  const scenario = randomScenarioGenerator(difficulty);
  console.log(`🎲 场景: ${scenario.name}`);
  console.log(`   规则数: ${scenario.rules.length}`);
  console.log(`   时间限制: ${scenario.timeLimit} 分钟\n`);

  // 模拟准备过程（随机完成70%）
  const preparations = await autoPrepare(scenario);

  const completedCount = preparations.filter((p) => p.completed).length;
  console.log(`📋 已完成准备: ${completedCount}/${preparations.length} 项`);

  // 模拟用时（随机）
  const timeSpent = Math.floor(scenario.timeLimit * 0.8 * 60); // 80%时间

  // 计算评分
  const scoreResult = calculateScore(
    preparations,
    scenario.rules,
    timeSpent / 60,
    scenario.timeLimit
  );

  // 显示结果
  showScoreResult(scoreResult, false);

  // 生成报告
  const report = generateDeficiencyReport(scoreResult, scenario);

  // 显示精简报告
  console.log('---------- 备战不足清单（精简版）----------');
  report.deficiencyItems.slice(0, 5).forEach((item, index) => {
    console.log(`${index + 1}. ${item.ruleName} - ${item.missedItem.name}`);
  });
  if (report.deficiencyItems.length > 5) {
    console.log(`... 还有 ${report.deficiencyItems.length - 5} 项`);
  }
  console.log('---------------------------------------------\n');

  // 保存记录
  saveGameRecord(scenario.id, scenario.name, scoreResult.totalScore, timeSpent / 60, false);
}

/**
 * 主命令处理循环
 */
async function mainLoop(): Promise<void> {
  showWelcome();
  showHelp();

  let running = true;

  while (running) {
    const rl = createInterface();
    rl.question('\n请输入命令: ', async (command) => {
      rl.close();

      const cmd = command.trim().toLowerCase();

      switch (cmd) {
        case 'new-game':
        case 'n':
          await runInteractiveGame();
          break;

        case 'submit':
        case 's':
          console.log('\n请先开始新游戏（使用 new-game 命令）');
          break;

        case 'report':
        case 'r':
          console.log('\n请先完成游戏后查看报告');
          break;

        case 'list':
        case 'l':
          showHistory();
          break;

        case 'replay':
          console.log('\n暂无回放功能（开发中）');
          break;

        case 'help':
        case 'h':
        case '?':
          showHelp();
          break;

        case 'quit':
        case 'q':
        case 'exit':
          running = false;
          console.log('\n👋 感谢使用飞检备战擂！再见！\n');
          break;

        case 'demo':
        case 'd':
          await runAutoGame();
          break;

        default:
          console.log(`\n未知命令: ${cmd}`);
          showHelp();
          break;
      }
    });

    // 等待命令处理完成
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 100);
    });

    if (!running) {
      break;
    }
  }
}

// 导出函数供测试使用
export {
  generateNewScenario,
  showScenarioDetails,
  selectPreparations,
  showPreparationProgress,
  showScoreResult,
  showDeficiencyReport,
  showHistory,
  getHistory,
  autoPrepare,
};

// 启动主程序
if (require.main === module) {
  mainLoop().catch((error) => {
    console.error('程序执行出错:', error);
    process.exit(1);
  });
}