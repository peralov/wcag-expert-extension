/**
 * Rule: duplicate-id
 * id attribute value must be unique
 * WCAG: 4.1.1 Parsing
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkDuplicateId(): RuleViolation | null {
	const allIds = document.querySelectorAll('[id]');
	const idCounts = new Map<string, Element[]>();

	allIds.forEach(el => {
		const id = el.id;
		if (!id) return;
		if (!idCounts.has(id)) idCounts.set(id, []);
		idCounts.get(id)!.push(el);
	});

	const duplicates: Element[] = [];
	idCounts.forEach((elements) => {
		if (elements.length > 1) duplicates.push(...elements);
	});

	if (!duplicates.length) return null;

	return {
		ruleId: 'duplicate-id',
		help: 'id attribute value must be unique',
		description: 'Ensures every id attribute value is unique.',
		impact: 'minor',
		nodes: duplicates.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: `Document has multiple elements with the same id: ${el.id}`,
		})),
	};
}

