/**
 * Rule: link-icon-only
 * Icon links must have an accessible name
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector, isIconOnlyText, hasAccessibleName, hasImageWithAlt } from '../../utils';

export function checkLinkIconOnly(): RuleViolation | null {
	const links = document.querySelectorAll('a[href]');
	const iconLinks = Array.from(links).filter(link => {
		const text = link.textContent?.trim() ?? '';
		// Skip empty links (handled by link-name rule)
		if (!text) return false;
		// Skip if it has an accessible name
		if (hasAccessibleName(link)) return false;
		// Skip if it has an image with alt text
		if (hasImageWithAlt(link)) return false;
		// Check if text is icon-only
		return isIconOnlyText(text);
	});

	if (!iconLinks.length) return null;

	return {
		ruleId: 'link-icon-only',
		help: 'Icon links must have an accessible name',
		description: 'Ensures links with only icons/emojis have aria-label or title for screen readers.',
		impact: 'serious',
		nodes: iconLinks.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: `Link contains only icon/emoji "${el.textContent?.trim()}" without accessible name`,
		})),
	};
}

