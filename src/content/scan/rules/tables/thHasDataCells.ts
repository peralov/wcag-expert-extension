/**
 * Rule: th-has-data-cells
 * Table header cells should have content
 * WCAG: 1.3.1 Info and Relationships
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkThHasDataCells(): RuleViolation | null {
	const thElements = document.querySelectorAll('th');
	const empty = Array.from(thElements).filter(th => {
		const text = th.textContent?.trim();
		const hasAriaLabel = th.getAttribute('aria-label');
		const hasAriaLabelledby = th.getAttribute('aria-labelledby');
		return !text && !hasAriaLabel && !hasAriaLabelledby;
	});

	if (!empty.length) return null;

	return {
		ruleId: 'th-has-data-cells',
		help: 'Table header cells should have content',
		description: 'Ensures table header cells have discernible text.',
		impact: 'serious',
		nodes: empty.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Table header cell is empty',
		})),
	};
}

