/**
 * Rule: button-icon-only
 * Icon buttons must have an accessible name
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector, isIconOnlyText, hasAccessibleName, hasImageWithAlt } from '../../utils';

export function checkButtonIconOnly(): RuleViolation | null {
	const buttons = document.querySelectorAll('button');
	const iconButtons = Array.from(buttons).filter(btn => {
		const text = btn.textContent?.trim() ?? '';
		// Skip empty buttons (handled by button-name rule)
		if (!text) return false;
		// Skip if it has an accessible name
		if (hasAccessibleName(btn)) return false;
		// Skip if it has an image with alt text
		if (hasImageWithAlt(btn)) return false;
		// Check if text is icon-only
		return isIconOnlyText(text);
	});

	if (!iconButtons.length) return null;

	return {
		ruleId: 'button-icon-only',
		help: 'Icon buttons must have an accessible name',
		description: 'Ensures buttons with only icons/emojis have aria-label or title for screen readers.',
		impact: 'serious',
		nodes: iconButtons.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: `Button contains only icon/emoji "${el.textContent?.trim()}" without accessible name`,
		})),
	};
}

