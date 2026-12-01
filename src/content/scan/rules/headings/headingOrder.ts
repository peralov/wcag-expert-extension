/**
 * Rule: heading-order
 * Heading levels should only increase by one
 * WCAG: 1.3.1 Info and Relationships
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkHeadingOrder(): RuleViolation | null {
	const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
	const skipped: Element[] = [];
	let lastLevel = 0;

	headings.forEach(h => {
		const level = parseInt(h.tagName[1]);
		if (lastLevel > 0 && level > lastLevel + 1) {
			skipped.push(h);
		}
		lastLevel = level;
	});

	if (!skipped.length) return null;

	return {
		ruleId: 'heading-order',
		help: 'Heading levels should only increase by one',
		description: 'Ensures the order of headings is semantically correct.',
		impact: 'moderate',
		nodes: skipped.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: `Heading level skipped: expected h${parseInt(el.tagName[1]) - 1} or lower`,
		})),
	};
}

