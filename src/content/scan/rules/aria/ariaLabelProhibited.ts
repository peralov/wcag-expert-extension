/**
 * Rule: aria-label-prohibited
 * aria-label and aria-labelledby should not be used on elements that don't support accessible names
 * Reference: https://www.w3.org/TR/html-aria/#docconformance-naming
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

// Roles that do not support accessible names
const ROLES_WITHOUT_ACCESSIBLE_NAME = [
	'none', 'presentation', // Not mapped to accessibility API
	'code', 'term', 'emphasis', 'strong', 'deletion', 'insertion', // Inline structural roles
	'paragraph', 'generic', 'time', 'subscript', 'superscript', 'caption',
];

// Roles that DO support accessible names
const ROLES_WITH_ACCESSIBLE_NAME = [
	// Widget roles
	'button', 'checkbox', 'combobox', 'gridcell', 'link', 'menuitem',
	'menuitemcheckbox', 'menuitemradio', 'option', 'progressbar', 'radio',
	'scrollbar', 'searchbox', 'slider', 'spinbutton', 'switch', 'tab',
	'tabpanel', 'textbox', 'treeitem',
	// Composite widget roles
	'grid', 'listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid',
	// Document structure roles that support naming
	'application', 'article', 'cell', 'columnheader', 'definition', 'dialog',
	'directory', 'document', 'feed', 'figure', 'group', 'heading', 'img',
	'list', 'listitem', 'math', 'note', 'region', 'row', 'rowgroup',
	'rowheader', 'separator', 'table', 'toolbar', 'tooltip',
	// Landmark roles
	'banner', 'complementary', 'contentinfo', 'form', 'main', 'navigation', 'search',
	// Live region roles
	'alert', 'alertdialog', 'log', 'marquee', 'status', 'timer',
];

// Elements that should not have aria-label/aria-labelledby without a role
const ELEMENTS_WITHOUT_ACCESSIBLE_NAME = [
	'div', 'span', 'p', 'code', 'em', 'strong', 'small', 'sub', 'sup',
	'abbr', 'cite', 'dfn', 'kbd', 'mark', 'q', 's', 'samp', 'u', 'var',
	'b', 'i', 'pre', 'blockquote',
];

export function checkAriaLabelProhibited(): RuleViolation | null {
	const elements = document.querySelectorAll('[aria-label], [aria-labelledby]');
	const prohibited = Array.from(elements).filter(el => {
		const tagName = el.tagName.toLowerCase();
		const role = el.getAttribute('role')?.toLowerCase();

		// If element has a role, check if that role supports naming
		if (role) {
			// Prohibited roles (none, presentation, structural inline roles)
			if (ROLES_WITHOUT_ACCESSIBLE_NAME.includes(role)) {
				return true;
			}
			// If role explicitly supports naming, it's allowed
			if (ROLES_WITH_ACCESSIBLE_NAME.includes(role)) {
				return false;
			}
		}

		// For elements without a role, check if the element type supports naming
		// Interactive elements always support naming
		if (['a', 'button', 'input', 'select', 'textarea', 'img', 'area'].includes(tagName)) {
			return false;
		}
		// Landmark elements support naming
		if (['header', 'footer', 'main', 'nav', 'aside', 'section', 'article', 'form'].includes(tagName)) {
			return false;
		}
		// Table elements that support naming
		if (['table', 'th', 'td', 'caption', 'figure', 'figcaption', 'fieldset', 'legend'].includes(tagName)) {
			return false;
		}
		// Media elements
		if (['video', 'audio', 'iframe', 'object', 'embed', 'svg'].includes(tagName)) {
			return false;
		}
		// Dialog
		if (tagName === 'dialog') {
			return false;
		}

		// Generic elements without a role that supports naming
		if (ELEMENTS_WITHOUT_ACCESSIBLE_NAME.includes(tagName)) {
			return true;
		}

		return false;
	});

	if (!prohibited.length) return null;

	return {
		ruleId: 'aria-label-prohibited',
		help: 'aria-label/aria-labelledby not allowed on this element',
		description: 'Ensures aria-label and aria-labelledby are only used on elements that support accessible names.',
		impact: 'serious',
		nodes: prohibited.map(el => {
			const tagName = el.tagName.toLowerCase();
			const role = el.getAttribute('role');
			const hasAriaLabel = el.hasAttribute('aria-label');
			const attr = hasAriaLabel ? 'aria-label' : 'aria-labelledby';
			const reason = role
				? `role="${role}" does not support accessible names`
				: `<${tagName}> element does not support accessible names`;
			return {
				element: el,
				target: getSelector(el),
				failureSummary: `${attr} is not allowed: ${reason}`,
			};
		}),
	};
}

