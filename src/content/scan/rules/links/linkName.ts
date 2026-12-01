/**
 * Rule: link-name
 * Links must have discernible text
 * WCAG: 2.4.4 Link Purpose (In Context)
 */

import type { RuleViolation } from '../../types';
import { getSelector, hasAccessibleName, hasImageWithAlt } from '../../utils';

const GENERIC_LINK_TEXTS = [
	'click here', 'here', 'read more', 'more', 'learn more', 'link', 'click',
];

export function checkLinkName(): RuleViolation[] {
	const violations: RuleViolation[] = [];
	const links = document.querySelectorAll('a[href]');

	// Empty links
	const empty = Array.from(links).filter(a =>
		!a.textContent?.trim() &&
		!hasAccessibleName(a) &&
		!hasImageWithAlt(a)
	);

	if (empty.length) {
		violations.push({
			ruleId: 'link-name',
			help: 'Links must have discernible text',
			description: 'Ensures links have discernible text.',
			impact: 'serious',
			nodes: empty.map(el => ({
				element: el,
				target: getSelector(el),
				failureSummary: 'Element has no accessible name',
			})),
		});
	}

	// Generic link text
	const generic = Array.from(links).filter(a => {
		const text = a.textContent?.trim().toLowerCase() || '';
		return GENERIC_LINK_TEXTS.includes(text);
	});

	if (generic.length) {
		violations.push({
			ruleId: 'link-name',
			help: 'Links should have descriptive text',
			description: 'Ensures links have text that describes their purpose.',
			impact: 'minor',
			nodes: generic.map(el => ({
				element: el,
				target: getSelector(el),
				failureSummary: `Link text "${el.textContent?.trim()}" is not descriptive`,
			})),
		});
	}

	return violations;
}

