/**
 * Rule: image-alt
 * Images must have alternate text
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkImageAlt(): RuleViolation | null {
	const images = document.querySelectorAll('img:not([alt])');

	if (!images.length) return null;

	return {
		ruleId: 'image-alt',
		help: 'Images must have alternate text',
		description: 'Ensures <img> elements have alternate text or a role of none or presentation.',
		impact: 'critical',
		nodes: Array.from(images).map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Element does not have an alt attribute',
		})),
	};
}

