/**
 * Rule: aria-hidden-focus
 * aria-hidden elements must not contain focusable elements
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaHiddenFocus(): RuleViolation | null {
	const elements = document.querySelectorAll(
		'[aria-hidden="true"] a[href], [aria-hidden="true"] button, [aria-hidden="true"] input:not([type="hidden"]), ' +
		'[aria-hidden="true"] select, [aria-hidden="true"] textarea, ' +
		'a[href][aria-hidden="true"], button[aria-hidden="true"], input[aria-hidden="true"]:not([type="hidden"])'
	);

	if (!elements.length) return null;

	return {
		ruleId: 'aria-hidden-focus',
		help: 'aria-hidden elements must not contain focusable elements',
		description: 'Ensures aria-hidden elements do not contain focusable elements.',
		impact: 'serious',
		nodes: Array.from(elements).map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Focusable element is within an aria-hidden context',
		})),
	};
}

