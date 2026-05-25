/**
 * 游戏状态管理单元测试
 */

import {
  GameState,
  GameSessionManager,
  validateGameSession,
  getSessionSummary,
} from './game-state';
import { Difficulty, RuleCategory, RuleSeverity } from '../shared/types';

// 创建测试用场景
function createTestScenario(id: string = 'test-scenario-1') {
  return {
    id,
    name: '测试场景',
    description: '这是一个测试场景',
    difficulty: Difficulty.MEDIUM,
    rules: [
      {
        id: 'rule-1',
        name: '测试规则1',
        category: RuleCategory.FEE_AUDIT,
        department: '测试科室',
        preparationItems: [
          {
            id: 'item-1',
            name: '准备项1',
            description: '准备项描述',
            required: true,
            suggestedTime: 5,
          },
          {
            id: 'item-2',
            name: '准备项2',
            description: '准备项描述',
            required: true,
            suggestedTime: 10,
          },
        ],
        violationPenalty: '违规处罚',
        severity: RuleSeverity.HIGH,
        description: '规则描述',
        commonViolations: ['违规1', '违规2'],
      },
    ],
    timeLimit: 30,
    applicableDepartments: ['测试科室'],
    createdAt: new Date(),
  };
}

describe('GameSessionManager', () => {
  let manager: GameSessionManager;

  beforeEach(() => {
    manager = new GameSessionManager();
  });

  describe('createSession', () => {
    it('should create a new session with Init state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);

      expect(session).toBeDefined();
      expect(session.id).toMatch(/^session_/);
      expect(session.state).toBe(GameState.Init);
      expect(session.scenario).toEqual(scenario);
      expect(session.preparations).toEqual([]);
      expect(session.totalPausedTime).toBe(0);
    });

    it('should store session in memory', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);

      const retrieved = manager.getSession(session.id);
      expect(retrieved).toEqual(session);
    });
  });

  describe('getSession', () => {
    it('should return undefined for non-existent session', () => {
      const session = manager.getSession('non-existent');
      expect(session).toBeUndefined();
    });
  });

  describe('transition', () => {
    it('should allow start transition from Init state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      const result = manager.start(session.id);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.InProgress);
      expect(result?.startTime).toBeDefined();
    });

    it('should allow pause transition from InProgress state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);
      const result = manager.pause(session.id);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.Paused);
    });

    it('should allow resume transition from Paused state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);
      manager.pause(session.id);
      const result = manager.resume(session.id);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.InProgress);
    });

    it('should allow submit transition from InProgress state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);

      const scoreResult = {
        scenarioId: scenario.id,
        completenessScore: 80,
        timelinessScore: 90,
        totalScore: 85,
        completedCount: 1,
        totalCount: 2,
        missedItems: [],
        ruleScores: [],
        timeSpent: 20,
        timeLimit: 30,
        expired: false,
      };

      const result = manager.submit(session.id, scoreResult);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.Completed);
      expect(result?.scoreResult).toEqual(scoreResult);
    });

    it('should allow timeout transition', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);

      const scoreResult = {
        scenarioId: scenario.id,
        completenessScore: 50,
        timelinessScore: 0,
        totalScore: 25,
        completedCount: 1,
        totalCount: 2,
        missedItems: [],
        ruleScores: [],
        timeSpent: 30,
        timeLimit: 30,
        expired: true,
      };

      const result = manager.timeout(session.id, scoreResult);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.Expired);
      expect(result?.scoreResult).toEqual(scoreResult);
    });

    it('should allow reset from Completed state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);

      const scoreResult = {
        scenarioId: scenario.id,
        completenessScore: 80,
        timelinessScore: 90,
        totalScore: 85,
        completedCount: 1,
        totalCount: 2,
        missedItems: [],
        ruleScores: [],
        timeSpent: 20,
        timeLimit: 30,
        expired: false,
      };

      manager.submit(session.id, scoreResult);
      const result = manager.reset(session.id);

      expect(result).toBeDefined();
      expect(result?.state).toBe(GameState.Init);
      expect(result?.scoreResult).toBeUndefined();
      expect(result?.preparations).toEqual([]);
    });

    it('should reject invalid transitions', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);

      // Cannot pause from Init state
      const result = manager.pause(session.id);
      expect(result).toBeUndefined();
    });
  });

  describe('updatePreparations', () => {
    it('should update preparations in Init state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);

      const preparations = [
        { itemId: 'item-1', ruleId: 'rule-1', completed: true },
        { itemId: 'item-2', ruleId: 'rule-1', completed: false },
      ];

      const result = manager.updatePreparations(session.id, preparations);

      expect(result).toBe(true);
      const updated = manager.getSession(session.id);
      expect(updated?.preparations).toEqual(preparations);
    });

    it('should update preparations in InProgress state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);

      const preparations = [
        { itemId: 'item-1', ruleId: 'rule-1', completed: true },
      ];

      const result = manager.updatePreparations(session.id, preparations);

      expect(result).toBe(true);
    });

    it('should reject updates in Completed state', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);
      manager.start(session.id);

      const scoreResult = {
        scenarioId: scenario.id,
        completenessScore: 80,
        timelinessScore: 90,
        totalScore: 85,
        completedCount: 1,
        totalCount: 2,
        missedItems: [],
        ruleScores: [],
        timeSpent: 20,
        timeLimit: 30,
        expired: false,
      };

      manager.submit(session.id, scoreResult);

      const result = manager.updatePreparations(session.id, []);
      expect(result).toBe(false);
    });
  });

  describe('getActiveSessions', () => {
    it('should return only active sessions', () => {
      const scenario1 = createTestScenario('scenario-1');
      const scenario2 = createTestScenario('scenario-2');

      const session1 = manager.createSession(scenario1);
      const session2 = manager.createSession(scenario2);

      manager.start(session1.id);
      // session2 remains in Init state

      const activeSessions = manager.getActiveSessions();

      expect(activeSessions).toHaveLength(1);
      expect(activeSessions[0].id).toBe(session1.id);
    });
  });

  describe('deleteSession', () => {
    it('should delete existing session', () => {
      const scenario = createTestScenario();
      const session = manager.createSession(scenario);

      const result = manager.deleteSession(session.id);

      expect(result).toBe(true);
      expect(manager.getSession(session.id)).toBeUndefined();
    });

    it('should return false for non-existent session', () => {
      const result = manager.deleteSession('non-existent');
      expect(result).toBe(false);
    });
  });

  describe('getStats', () => {
    it('should return correct statistics', () => {
      const scenario1 = createTestScenario('scenario-1');
      const scenario2 = createTestScenario('scenario-2');
      const scenario3 = createTestScenario('scenario-3');

      const session1 = manager.createSession(scenario1);
      manager.createSession(scenario2);
      manager.createSession(scenario3);

      manager.start(session1.id);

      const stats = manager.getStats();

      expect(stats.total).toBe(3);
      expect(stats.byState[GameState.Init]).toBe(2);
      expect(stats.byState[GameState.InProgress]).toBe(1);
    });
  });
});

describe('validateGameSession', () => {
  it('should validate a correct session', () => {
    const scenario = createTestScenario();
    const session = {
      id: 'test-session',
      state: GameState.Init,
      scenario,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    const result = validateGameSession(session);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject session without id', () => {
    const scenario = createTestScenario();
    const session = {
      id: '',
      state: GameState.Init,
      scenario,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    } as any;

    const result = validateGameSession(session);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Session ID is required');
  });

  it('should reject session without scenario', () => {
    const session = {
      id: 'test-session',
      state: GameState.Init,
      scenario: null as any,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    const result = validateGameSession(session);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Scenario is required');
  });

  it('should reject invalid state', () => {
    const scenario = createTestScenario();
    const session = {
      id: 'test-session',
      state: 'invalid-state' as any,
      scenario,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    const result = validateGameSession(session);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Invalid game state');
  });
});

describe('getSessionSummary', () => {
  it('should return correct summary for new session', () => {
    const scenario = createTestScenario();
    const session = {
      id: 'test-session',
      state: GameState.Init,
      scenario,
      preparations: [],
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    const summary = getSessionSummary(session);

    expect(summary.id).toBe('test-session');
    expect(summary.state).toBe(GameState.Init);
    expect(summary.scenarioName).toBe('测试场景');
    expect(summary.preparationProgress).toBe(0);
    expect(summary.elapsedTime).toBeUndefined();
  });

  it('should calculate preparation progress correctly', () => {
    const scenario = createTestScenario();
    const session = {
      id: 'test-session',
      state: GameState.InProgress,
      scenario,
      preparations: [
        { itemId: 'item-1', ruleId: 'rule-1', completed: true },
        { itemId: 'item-2', ruleId: 'rule-1', completed: false },
      ],
      startTime: new Date(),
      totalPausedTime: 0,
      createdAt: new Date(),
    };

    const summary = getSessionSummary(session);

    // 1 out of 2 items completed = 50%
    expect(summary.preparationProgress).toBe(50);
    expect(summary.elapsedTime).toBeDefined();
  });
});