/**
 * Rule: label
 * Form elements must have labels
 * WCAG: 1.3.1 Info and Relationships
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

function hasLabel(el: Element): boolean {
	if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return true;
	if (el.getAttribute('title')) return true;
	const id = el.id;
	if (id && document.querySelector(`label[for="${id}"]`)) return true;
	if (el.closest('label')) return true;
	return false;
}

export function checkLabel(): RuleViolation[] {
	const violations: RuleViolation[] = [];

	// Form inputs without labels
	const inputs = document.querySelectorAll(
		'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"])'
	);
	const unlabeledInputs = Array.from(inputs).filter(input => !hasLabel(input));
	if (unlabeledInputs.length) {
		violations.push({
			ruleId: 'label',
			help: 'Form elements must have labels',
			description: 'Ensures every form element has a label.',
			impact: 'critical',
			nodes: unlabeledInputs.map(el => ({
				element: el,
				target: getSelector(el),
				failureSummary: 'Form element does not have an associated label',
			})),
		});
	}

	// Select without labels
	const selects = document.querySelectorAll('select');
	const unlabeledSelects = Array.from(selects).filter(select => !hasLabel(select));
	if (unlabeledSelects.length) {
		violations.push({
			ruleId: 'select-name',
			help: 'Select elements must have an accessible name',
			description: 'Ensures select elements have an accessible name.',
			impact: 'critical',
			nodes: unlabeledSelects.map(el => ({
				element: el,
				target: getSelector(el),
				failureSummary: 'Select element does not have an associated label',
			})),
		});
	}

	// Textarea without labels
	const textareas = document.querySelectorAll('textarea');
	const unlabeledTextareas = Array.from(textareas).filter(ta => !hasLabel(ta));
	if (unlabeledTextareas.length) {
		violations.push({
			ruleId: 'label',
			help: 'Form elements must have labels',
			description: 'Ensures every form element has a label.',
			impact: 'critical',
			nodes: unlabeledTextareas.map(el => ({
				element: el,
				target: getSelector(el),
				failureSummary: 'Textarea does not have an associated label',
			})),
		});
	}

	return violations;
}

