/**
 * 最小化的 scenario-engine 测试
 */

import { randomScenarioGenerator } from './scenario-engine';
import { Difficulty } from '../shared/types';

describe('ScenarioEngine Minimal', () => {
  it('should generate a basic scenario', () => {
    const scenario = randomScenarioGenerator(Difficulty.EASY, 3);
    expect(scenario).toBeDefined();
    expect(scenario.id).toBeDefined();
    expect(scenario.name).toBeDefined();
  });

  it('should have rules', () => {
    const scenario = randomScenarioGenerator(Difficulty.MEDIUM, 4);
    expect(scenario.rules.length).toBe(4);
  });
});