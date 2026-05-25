/**
 * 场景引擎单元测试
 */

import {
  randomScenarioGenerator,
  getDifficultyLabel,
  getRandomPredefinedScenario,
  getScenarioByDifficulty,
  calculateDifficultyWeight,
  validateInspectionScenario,
  getAllPreparationItems,
  getTotalPreparationItemCount,
} from './scenario-engine';
import { Difficulty, Rule, InspectionScenario } from '../shared/types';

describe('ScenarioEngine', () => {
  describe('randomScenarioGenerator', () => {
    it('应该生成有效场景', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM);

      expect(scenario).toBeDefined();
      expect(scenario.id).toBeDefined();
      expect(scenario.name).toBeDefined();
      expect(scenario.description).toBeDefined();
      expect(scenario.rules).toBeDefined();
      expect(scenario.rules.length).toBeGreaterThan(0);
      expect(scenario.timeLimit).toBeGreaterThan(0);
      expect(scenario.applicableDepartments).toBeDefined();
      expect(scenario.applicableDepartments.length).toBeGreaterThan(0);
    });

    it('应该根据难度调整规则数量', () => {
      const easyScenario = randomScenarioGenerator(Difficulty.EASY);
      const hardScenario = randomScenarioGenerator(Difficulty.HARD);

      // 困难模式规则数量应 >= 简单模式
      expect(hardScenario.rules.length).toBeGreaterThanOrEqual(easyScenario.rules.length);
    });

    it('应该根据难度调整时间限制', () => {
      const easyScenario = randomScenarioGenerator(Difficulty.EASY);
      const hardScenario = randomScenarioGenerator(Difficulty.HARD);

      // 简单模式时间应该更充裕
      expect(easyScenario.timeLimit).toBeGreaterThanOrEqual(hardScenario.timeLimit);
    });

    it('应该支持指定规则数量', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM, 10);
      expect(scenario.rules.length).toBe(10);
    });

    it('应该覆盖多个规则类别', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM);
      const categories = new Set(scenario.rules.map(r => r.category));
      expect(categories.size).toBeGreaterThan(1);
    });
  });

  describe('getDifficultyLabel', () => {
    it('应该返回正确的难度标签', () => {
      expect(getDifficultyLabel(Difficulty.EASY)).toBe('简单');
      expect(getDifficultyLabel(Difficulty.MEDIUM)).toBe('中等');
      expect(getDifficultyLabel(Difficulty.HARD)).toBe('困难');
    });
  });

  describe('getRandomPredefinedScenario', () => {
    it('应该返回一个预定义场景', () => {
      const scenario = getRandomPredefinedScenario();
      expect(scenario).toBeDefined();
      expect(scenario.id).toBeDefined();
      expect(scenario.name).toBeDefined();
    });
  });

  describe('getScenarioByDifficulty', () => {
    it('应该返回指定难度的场景', () => {
      const scenario = getScenarioByDifficulty(Difficulty.EASY);
      expect(scenario.difficulty).toBe(Difficulty.EASY);
    });
  });

  describe('calculateDifficultyWeight', () => {
    it('应该返回正确的权重值', () => {
      expect(calculateDifficultyWeight(Difficulty.EASY)).toBe(1.0);
      expect(calculateDifficultyWeight(Difficulty.MEDIUM)).toBe(1.0);
      expect(calculateDifficultyWeight(Difficulty.HARD)).toBe(1.2);
    });
  });

  describe('validateInspectionScenario', () => {
    it('应该验证有效场景', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM);
      const result = validateInspectionScenario(scenario);
      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('应该检测无效场景', () => {
      const invalidScenario = {
        id: '',
        name: '',
        rules: [] as Rule[],
        timeLimit: 0,
        applicableDepartments: [] as string[],
      };
      const result = validateInspectionScenario(invalidScenario as unknown as InspectionScenario);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('getAllPreparationItems', () => {
    it('应该返回所有唯一准备项', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM);
      const items = getAllPreparationItems(scenario);

      expect(items.length).toBeGreaterThan(0);

      // 检查唯一性
      const ids = items.map(i => i.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(items.length);
    });
  });

  describe('getTotalPreparationItemCount', () => {
    it('应该返回正确的准备项总数', () => {
      const scenario = randomScenarioGenerator(Difficulty.MEDIUM);
      const items = getAllPreparationItems(scenario);
      const count = getTotalPreparationItemCount(scenario);

      expect(count).toBe(items.length);
    });
  });
});