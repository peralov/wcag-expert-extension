/**
 * Rule: aria-activedescendant-valid
 * Ensures aria-activedescendant references a valid descendant or owned element
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaActivedescendantValid(): RuleViolation | null {
	const elements = document.querySelectorAll('[aria-activedescendant]');
	const invalid = Array.from(elements).filter(el => {
		const id = el.getAttribute('aria-activedescendant');
		if (!id) return false;
		const target = document.getElementById(id);
		// Must exist and be a DOM descendant (or owned via aria-owns)
		if (!target) return true;
		// Check if it's a descendant
		if (el.contains(target)) return false;
		// Check if it's in aria-owns
		const ownsIds = el.getAttribute('aria-owns')?.split(/\s+/) || [];
		if (ownsIds.includes(id)) return false;
		return true;
	});

	if (!invalid.length) return null;

	return {
		ruleId: 'aria-activedescendant-valid',
		help: 'aria-activedescendant must reference a valid descendant',
		description: 'Ensures aria-activedescendant references an ID of a DOM descendant or element owned via aria-owns.',
		impact: 'serious',
		nodes: invalid.map(el => {
			const id = el.getAttribute('aria-activedescendant');
			const target = document.getElementById(id || '');
			const reason = !target
				? `references non-existent ID "${id}"`
				: `"${id}" is not a descendant of this element`;
			return {
				element: el,
				target: getSelector(el),
				failureSummary: `aria-activedescendant ${reason}`,
			};
		}),
	};
}

