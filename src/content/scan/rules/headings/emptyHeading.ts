/**
 * Rule: empty-heading
 * Headings must not be empty
 * WCAG: 1.3.1 Info and Relationships
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkEmptyHeading(): RuleViolation | null {
	const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
	const empty = Array.from(headings).filter(h => !h.textContent?.trim());

	if (!empty.length) return null;

	return {
		ruleId: 'empty-heading',
		help: 'Headings must not be empty',
		description: 'Ensures headings have discernible text.',
		impact: 'minor',
		nodes: empty.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Heading has no text content',
		})),
	};
}

