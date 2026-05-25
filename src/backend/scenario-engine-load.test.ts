/**
 * 测试 scenario-engine 模块加载
 */

import { randomScenarioGenerator } from './scenario-engine';

describe('ScenarioEngineLoadTest', () => {
  it('should load scenario-engine module', () => {
    const scenario = randomScenarioGenerator();
    expect(scenario).toBeDefined();
    expect(scenario.id).toBeDefined();
  });
});