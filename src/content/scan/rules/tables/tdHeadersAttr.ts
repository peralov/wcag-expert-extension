/**
 * Rule: td-headers-attr
 * Data tables should have th elements
 * WCAG: 1.3.1 Info and Relationships
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkTdHeadersAttr(): RuleViolation | null {
	const tables = document.querySelectorAll('table');
	const noHeaders = Array.from(tables).filter(t =>
		!t.querySelector('th') &&
		t.querySelectorAll('tr').length > 1
	);

	if (!noHeaders.length) return null;

	return {
		ruleId: 'td-headers-attr',
		help: 'Data tables should have th elements',
		description: 'Ensures data table headers are properly associated.',
		impact: 'serious',
		nodes: noHeaders.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Table has no header cells',
		})),
	};
}

