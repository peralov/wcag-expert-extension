/**
 * Rule: document-title-descriptive
 * Page title should be descriptive, not generic
 * WCAG: 2.4.2 Page Titled
 */

import type { RuleViolation } from '../../types';

const GENERIC_TITLES = [
	'page', 'home', 'untitled', 'document', 'new page', 'welcome',
	'index', 'default', 'homepage', 'website', 'site', 'web page',
	'title', 'no title', 'blank', 'empty', 'test', 'sample',
];

export function checkDocumentTitleDescriptive(): RuleViolation | null {
	const title = document.title?.trim();
	if (!title || !GENERIC_TITLES.includes(title.toLowerCase())) return null;

	return {
		ruleId: 'document-title-descriptive',
		help: 'Page title should be descriptive',
		description: 'Ensures page title describes the page content or purpose.',
		impact: 'moderate',
		nodes: [{
			element: document.head || document.documentElement,
			target: 'head > title',
			failureSummary: `Page title "${title}" is too generic and does not describe the page content`,
		}],
	};
}

