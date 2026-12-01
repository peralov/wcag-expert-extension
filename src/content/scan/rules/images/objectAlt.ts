/**
 * Rule: object-alt
 * Object elements must have accessible names
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkObjectAlt(): RuleViolation | null {
	const objects = document.querySelectorAll('object[data]');
	const unlabeled = Array.from(objects).filter(obj => {
		if (obj.getAttribute('aria-label') || obj.getAttribute('aria-labelledby')) return false;
		if (obj.getAttribute('title')) return false;
		if (obj.textContent?.trim()) return false;
		return true;
	});

	if (!unlabeled.length) return null;

	return {
		ruleId: 'object-alt',
		help: 'Object elements must have accessible names',
		description: 'Ensures <object> elements have accessible names.',
		impact: 'serious',
		nodes: unlabeled.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Object element does not have an accessible name or fallback content',
		})),
	};
}

