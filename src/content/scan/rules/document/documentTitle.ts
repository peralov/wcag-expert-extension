/**
 * Rule: document-title
 * Documents must have a <title> element
 * WCAG: 2.4.2 Page Titled
 */

import type { RuleViolation } from '../../types';

export function checkDocumentTitle(): RuleViolation | null {
	const title = document.title?.trim();
	if (title) return null;

	return {
		ruleId: 'document-title',
		help: 'Documents must have a <title> element',
		description: 'Ensures each HTML document contains a non-empty <title> element.',
		impact: 'serious',
		nodes: [{
			element: document.head || document.documentElement,
			target: 'head',
			failureSummary: 'Document does not have a non-empty <title> element',
		}],
	};
}

