/**
 * Rule: click-events-have-key-events
 * Clickable elements must be keyboard accessible
 * WCAG: 2.1.1 Keyboard
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkClickEventsHaveKeyEvents(): RuleViolation | null {
	const elements = document.querySelectorAll('div[onclick], span[onclick]');
	const invalid = Array.from(elements).filter(el => {
		const hasRole = el.hasAttribute('role');
		const hasTabindex = el.hasAttribute('tabindex');
		const hasKeyHandler = el.hasAttribute('onkeydown') || el.hasAttribute('onkeyup') || el.hasAttribute('onkeypress');
		// If it has role AND tabindex, it's likely accessible
		if (hasRole && hasTabindex) return false;
		// If it has keyboard handler, it might be accessible
		if (hasKeyHandler && hasTabindex) return false;
		return true;
	});

	if (!invalid.length) return null;

	return {
		ruleId: 'click-events-have-key-events',
		help: 'Clickable elements must be keyboard accessible',
		description: 'Ensures elements with click handlers are accessible via keyboard.',
		impact: 'serious',
		nodes: invalid.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Element has onclick but no role, tabindex, or keyboard event handlers',
		})),
	};
}

