/**
 * Rule: button-name
 * Buttons must have discernible text
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector, hasAccessibleName, hasImageWithAlt } from '../../utils';

export function checkButtonName(): RuleViolation | null {
	const buttons = document.querySelectorAll('button');
	const empty = Array.from(buttons).filter(btn =>
		!btn.textContent?.trim() &&
		!hasAccessibleName(btn) &&
		!hasImageWithAlt(btn)
	);

	if (!empty.length) return null;

	return {
		ruleId: 'button-name',
		help: 'Buttons must have discernible text',
		description: 'Ensures buttons have discernible text.',
		impact: 'critical',
		nodes: empty.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Element has no accessible name',
		})),
	};
}

