/**
 * Rule: svg-img-alt
 * SVG elements with explicit role must have an accessible name
 * Based on W3C ACT Rule 7d6734
 * https://www.w3.org/WAI/standards-guidelines/act/rules/7d6734/
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

// Roles that require an accessible name per ACT Rule 7d6734
const ROLES_REQUIRING_NAME = ['img', 'graphics-document', 'graphics-symbol'];

export function checkSvgImgAlt(): RuleViolation | null {
	// Check all SVG elements (including nested ones like <circle>)
	const svgElements = document.querySelectorAll('svg, svg *');
	const unlabeled = Array.from(svgElements).filter(el => {
		const role = el.getAttribute('role');

		// Only applies to elements with explicit roles of img, graphics-document, or graphics-symbol
		if (!role || !ROLES_REQUIRING_NAME.includes(role)) return false;

		// Skip if not in accessibility tree (aria-hidden)
		if (el.getAttribute('aria-hidden') === 'true') return false;
		if (el.closest('[aria-hidden="true"]')) return false;

		// Has accessible name via aria-label - OK
		if (el.getAttribute('aria-label')?.trim()) return false;
		// Has accessible name via aria-labelledby - OK
		if (el.getAttribute('aria-labelledby')) return false;
		// Has title element (for SVG elements) - OK
		if (el.tagName.toLowerCase() === 'svg' && el.querySelector('title')?.textContent?.trim()) return false;

		return true;
	});

	if (!unlabeled.length) return null;

	return {
		ruleId: 'svg-img-alt',
		help: 'SVG element with explicit role has non-empty accessible name',
		description: 'Ensures SVG elements with an explicit role of img, graphics-document, or graphics-symbol have an accessible name.',
		impact: 'serious',
		nodes: unlabeled.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: `Element has role="${el.getAttribute('role')}" but no accessible name`,
		})),
	};
}

