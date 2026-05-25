/**
 * 测试从 shared 模块导入
 */

import { Difficulty, RuleCategory, RuleSeverity } from '../shared/types';

describe('SharedTypesTest', () => {
  it('should import types from shared', () => {
    expect(Difficulty.EASY).toBe(0.3);
    expect(RuleCategory.FEE_AUDIT).toBe('fee_audit');
    expect(RuleSeverity.HIGH).toBe(3);
  });
});