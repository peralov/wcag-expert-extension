/**
 * Rule: frame-title
 * Frames must have a title attribute
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkFrameTitle(): RuleViolation | null {
	const iframes = document.querySelectorAll('iframe:not([title]), iframe[title=""]');

	if (!iframes.length) return null;

	return {
		ruleId: 'frame-title',
		help: 'Frames must have a title attribute',
		description: 'Ensures <iframe> and <frame> elements have an accessible name.',
		impact: 'serious',
		nodes: Array.from(iframes).map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Element has no title attribute',
		})),
	};
}

