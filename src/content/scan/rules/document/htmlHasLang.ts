/**
 * Rule: html-has-lang
 * <html> element must have a lang attribute
 * WCAG: 3.1.1 Language of Page
 */

import type { RuleViolation } from '../../types';

export function checkHtmlHasLang(): RuleViolation | null {
	const html = document.documentElement;
	if (html.getAttribute('lang')) return null;

	return {
		ruleId: 'html-has-lang',
		help: '<html> element must have a lang attribute',
		description: 'Ensures every HTML document has a lang attribute.',
		impact: 'serious',
		nodes: [{
			element: html,
			target: 'html',
			failureSummary: 'The <html> element does not have a lang attribute',
		}],
	};
}

