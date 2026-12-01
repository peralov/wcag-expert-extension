/**
 * Rule: blink
 * Blink and marquee elements must not be used
 * WCAG: 2.2.2 Pause, Stop, Hide
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkBlink(): RuleViolation | null {
	const elements = document.querySelectorAll('blink, marquee');

	if (!elements.length) return null;

	return {
		ruleId: 'blink',
		help: 'Blink and marquee elements must not be used',
		description: 'Ensures <blink> and <marquee> elements are not used.',
		impact: 'serious',
		nodes: Array.from(elements).map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Element causes content to blink or scroll automatically',
		})),
	};
}

