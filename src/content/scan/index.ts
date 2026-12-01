/**
 * Native DOM accessibility rules
 * Fast checks that run in <50ms, providing instant feedback while axe-core runs
 */

export type { RuleViolation, RuleViolationNode, RuleCheck, QuickViolation } from './types';
export { getSelector } from './utils';

import type { RuleViolation } from './types';
import { runAllRules } from './rules';

/**
 * Run all native accessibility rules
 * Returns violations without waiting for axe-core
 */
export function runQuickChecks(): RuleViolation[] {
	console.time('[WCAG Expert] Native rules');

	const violations = runAllRules();

	console.timeEnd('[WCAG Expert] Native rules');
	console.log(`[WCAG Expert] Native rules found ${violations.length} issue types, ${violations.reduce((s, v) => s + v.nodes.length, 0)} affected elements`);

	return violations;
}
