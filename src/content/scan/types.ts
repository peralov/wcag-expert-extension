/**
 * Types for native DOM accessibility rules
 */

export interface RuleViolationNode {
	element: Element;
	target: string;
	failureSummary: string;
}

export interface RuleViolation {
	ruleId: string;
	help: string;
	description: string;
	impact: 'critical' | 'serious' | 'moderate' | 'minor';
	nodes: RuleViolationNode[];
}

/**
 * A rule check function returns a violation or null
 */
export type RuleCheck = () => RuleViolation | null;

// Legacy aliases for backwards compatibility
export type QuickViolation = RuleViolation;
export type QuickViolationNode = RuleViolationNode;

// Re-export getSelector from utils
export { getSelector } from './utils';

