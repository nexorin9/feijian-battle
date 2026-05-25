/**
 * 规则数据模块单元测试
 */

import {
  ruleLibrary,
  predefinedScenarios,
  getAllCategories,
  getRulesByCategory,
  getRulesByDepartment,
  getRuleCount,
  getRuleLibrarySummary,
} from '../shared/rule-data';
import { Rule, RuleCategory, RuleSeverity } from '../shared/types';

describe('Rule Data Module', () => {
  describe('ruleLibrary', () => {
    it('should contain rules', () => {
      expect(ruleLibrary.length).toBeGreaterThan(0);
    });

    it('should have valid rule structure', () => {
      ruleLibrary.forEach(rule => {
        expect(rule.id).toBeDefined();
        expect(rule.name).toBeDefined();
        expect(rule.category).toBeDefined();
        expect(rule.department).toBeDefined();
        expect(rule.severity).toBeDefined();
        expect(rule.preparationItems).toBeDefined();
        expect(rule.preparationItems.length).toBeGreaterThan(0);
      });
    });

    it('should have valid categories', () => {
      const validCategories = Object.values(RuleCategory);
      ruleLibrary.forEach(rule => {
        expect(validCategories).toContain(rule.category);
      });
    });

    it('should have valid severities', () => {
      const validSeverities = Object.values(RuleSeverity);
      ruleLibrary.forEach(rule => {
        expect(validSeverities).toContain(rule.severity);
      });
    });

    it('should have preparation items with required flag', () => {
      ruleLibrary.forEach(rule => {
        rule.preparationItems.forEach(item => {
          expect(item.id).toBeDefined();
          expect(item.name).toBeDefined();
          expect(typeof item.required).toBe('boolean');
          expect(typeof item.suggestedTime).toBe('number');
        });
      });
    });
  });

  describe('predefinedScenarios', () => {
    it('should contain scenarios', () => {
      expect(predefinedScenarios.length).toBeGreaterThan(0);
    });

    it('should have valid scenario structure', () => {
      predefinedScenarios.forEach(scenario => {
        expect(scenario.id).toBeDefined();
        expect(scenario.name).toBeDefined();
        expect(scenario.difficulty).toBeDefined();
        expect(scenario.rules).toBeDefined();
        expect(scenario.rules.length).toBeGreaterThan(0);
        expect(scenario.timeLimit).toBeGreaterThan(0);
        expect(scenario.applicableDepartments).toBeDefined();
        expect(scenario.applicableDepartments.length).toBeGreaterThan(0);
      });
    });

    it('should reference existing rules', () => {
      const ruleIds = new Set(ruleLibrary.map(r => r.id));
      predefinedScenarios.forEach(scenario => {
        scenario.rules.forEach(rule => {
          expect(ruleIds.has(rule.id)).toBe(true);
        });
      });
    });
  });

  describe('getAllCategories', () => {
    it('should return all categories', () => {
      const categories = getAllCategories();
      expect(categories.length).toBe(Object.keys(RuleCategory).length);
    });

    it('should include all category types', () => {
      const categories = getAllCategories();
      expect(categories).toContain(RuleCategory.FEE_AUDIT);
      expect(categories).toContain(RuleCategory.DRUG);
      expect(categories).toContain(RuleCategory.DIAGNOSTIC);
    });
  });

  describe('getRulesByCategory', () => {
    it('should return rules for specific category', () => {
      const feeRules = getRulesByCategory(RuleCategory.FEE_AUDIT);
      expect(feeRules.length).toBeGreaterThan(0);
      feeRules.forEach(rule => {
        expect(rule.category).toBe(RuleCategory.FEE_AUDIT);
      });
    });

    it('should return non-empty array for known categories', () => {
      const allCategories = getAllCategories();
      allCategories.forEach(category => {
        const rules = getRulesByCategory(category);
        expect(rules.length).toBeGreaterThan(0);
      });
    });
  });

  describe('getRulesByDepartment', () => {
    it('should return rules for specific department', () => {
      const rules = getRulesByDepartment('收费处');
      expect(rules.length).toBeGreaterThan(0);
    });

    it('should return rules containing department string', () => {
      const rules = getRulesByDepartment('信息科');
      rules.forEach(rule => {
        expect(rule.department).toContain('信息科');
      });
    });

    it('should return empty array for unknown department', () => {
      const rules = getRulesByDepartment('不存在的科室');
      expect(rules.length).toBe(0);
    });
  });

  describe('getRuleCount', () => {
    it('should return total rule count', () => {
      const count = getRuleCount();
      expect(count).toBe(ruleLibrary.length);
    });

    it('should return positive number', () => {
      const count = getRuleCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('getRuleLibrarySummary', () => {
    it('should return summary by category', () => {
      const summary = getRuleLibrarySummary();
      expect(summary.length).toBeGreaterThan(0);

      summary.forEach(item => {
        expect(item.category).toBeDefined();
        expect(item.count).toBeGreaterThan(0);
      });
    });

    it('should have total count matching ruleLibrary', () => {
      const summary = getRuleLibrarySummary();
      const totalCount = summary.reduce((sum, item) => sum + item.count, 0);
      expect(totalCount).toBe(ruleLibrary.length);
    });

    it('should have unique categories', () => {
      const summary = getRuleLibrarySummary();
      const categories = summary.map(item => item.category);
      const uniqueCategories = new Set(categories);
      expect(uniqueCategories.size).toBe(categories.length);
    });
  });
});