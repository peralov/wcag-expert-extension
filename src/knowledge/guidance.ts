import type { IssueCategory, WcagTag } from '@/ui/types';

// WCAG Success Criteria with slugs and titles for W3C documentation URLs
// Based on https://www.w3.org/WAI/WCAG22/Understanding/
export interface WcagCriterion {
	id: string; // e.g., "1.1.1"
	slug: string; // e.g., "non-text-content"
	title: string; // e.g., "Non-text Content"
	level: 'A' | 'AA' | 'AAA';
}

// Map of axe-core rule IDs to WCAG success criteria
export const RULE_TO_WCAG: Record<string, WcagCriterion[]> = {
	// 1.1.1 Non-text Content (Level A)
	'image-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'image-alt-suspicious': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'button-icon-only': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'link-icon-only': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'input-image-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'role-img-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'svg-img-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'object-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],
	'area-alt': [{ id: '1.1.1', slug: 'non-text-content', title: 'Non-text Content', level: 'A' }],

	// 1.2.1 Audio-only and Video-only (Level A)
	'audio-caption': [{ id: '1.2.1', slug: 'audio-only-and-video-only-prerecorded', title: 'Audio-only and Video-only (Prerecorded)', level: 'A' }],
	'video-caption': [{ id: '1.2.2', slug: 'captions-prerecorded', title: 'Captions (Prerecorded)', level: 'A' }],

	// 1.3.1 Info and Relationships (Level A)
	'label': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'label-title-only': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'list': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'listitem': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'definition-list': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'dlitem': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'th-has-data-cells': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'td-headers-attr': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'table-duplicate-name': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'p-as-heading': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],

	// 1.3.4 Orientation (Level AA) - WCAG 2.1
	'css-orientation-lock': [{ id: '1.3.4', slug: 'orientation', title: 'Orientation', level: 'AA' }],

	// 1.3.5 Identify Input Purpose (Level AA) - WCAG 2.1
	'autocomplete-valid': [{ id: '1.3.5', slug: 'identify-input-purpose', title: 'Identify Input Purpose', level: 'AA' }],

	// 1.4.1 Use of Color (Level A)
	'link-in-text-block': [{ id: '1.4.1', slug: 'use-of-color', title: 'Use of Color', level: 'A' }],

	// 1.4.2 Audio Control (Level A)
	'no-autoplay-audio': [{ id: '1.4.2', slug: 'audio-control', title: 'Audio Control', level: 'A' }],

	// 1.4.3 Contrast (Minimum) (Level AA)
	'color-contrast': [{ id: '1.4.3', slug: 'contrast-minimum', title: 'Contrast (Minimum)', level: 'AA' }],

	// 1.4.4 Resize Text (Level AA)
	'meta-viewport': [{ id: '1.4.4', slug: 'resize-text', title: 'Resize Text', level: 'AA' }],
	'meta-viewport-large': [{ id: '1.4.4', slug: 'resize-text', title: 'Resize Text', level: 'AA' }],

	// 1.4.6 Contrast (Enhanced) (Level AAA)
	'color-contrast-enhanced': [{ id: '1.4.6', slug: 'contrast-enhanced', title: 'Contrast (Enhanced)', level: 'AAA' }],

	// 1.4.10 Reflow (Level AA) - WCAG 2.1
	'avoid-inline-spacing': [{ id: '1.4.12', slug: 'text-spacing', title: 'Text Spacing', level: 'AA' }],

	// 1.4.12 Text Spacing (Level AA) - WCAG 2.1
	'target-size': [{ id: '2.5.8', slug: 'target-size-minimum', title: 'Target Size (Minimum)', level: 'AA' }],

	// 2.1.1 Keyboard (Level A)
	'scrollable-region-focusable': [{ id: '2.1.1', slug: 'keyboard', title: 'Keyboard', level: 'A' }],
	'click-events-have-key-events': [{ id: '2.1.1', slug: 'keyboard', title: 'Keyboard', level: 'A' }],

	// 2.1.2 No Keyboard Trap (Level A)
	'focus-trap': [{ id: '2.1.2', slug: 'no-keyboard-trap', title: 'No Keyboard Trap', level: 'A' }],

	// 2.1.4 Character Key Shortcuts (Level A) - WCAG 2.1
	'accesskeys': [{ id: '2.1.4', slug: 'character-key-shortcuts', title: 'Character Key Shortcuts', level: 'A' }],

	// 2.2.1 Timing Adjustable (Level A)
	'meta-refresh': [{ id: '2.2.1', slug: 'timing-adjustable', title: 'Timing Adjustable', level: 'A' }],

	// 2.2.2 Pause, Stop, Hide (Level A)
	'blink': [{ id: '2.2.2', slug: 'pause-stop-hide', title: 'Pause, Stop, Hide', level: 'A' }],
	'marquee': [{ id: '2.2.2', slug: 'pause-stop-hide', title: 'Pause, Stop, Hide', level: 'A' }],

	// 2.3.1 Three Flashes or Below Threshold (Level A)
	// No direct axe rule

	// 2.4.1 Bypass Blocks (Level A)
	'bypass': [{ id: '2.4.1', slug: 'bypass-blocks', title: 'Bypass Blocks', level: 'A' }],
	'region': [{ id: '2.4.1', slug: 'bypass-blocks', title: 'Bypass Blocks', level: 'A' }],
	'skip-link': [{ id: '2.4.1', slug: 'bypass-blocks', title: 'Bypass Blocks', level: 'A' }],

	// 2.4.2 Page Titled (Level A)
	'document-title': [{ id: '2.4.2', slug: 'page-titled', title: 'Page Titled', level: 'A' }],
	'document-title-descriptive': [{ id: '2.4.2', slug: 'page-titled', title: 'Page Titled', level: 'A' }],

	// 2.4.3 Focus Order (Level A)
	'tabindex': [{ id: '2.4.3', slug: 'focus-order', title: 'Focus Order', level: 'A' }],

	// 2.4.4 Link Purpose (In Context) (Level A)
	'link-name': [{ id: '2.4.4', slug: 'link-purpose-in-context', title: 'Link Purpose (In Context)', level: 'A' }],

	// 2.4.6 Headings and Labels (Level AA)
	'empty-heading': [{ id: '2.4.6', slug: 'headings-and-labels', title: 'Headings and Labels', level: 'AA' }],

	// 2.4.7 Focus Visible (Level AA)
	'focus-order-semantics': [{ id: '2.4.7', slug: 'focus-visible', title: 'Focus Visible', level: 'AA' }],

	// 2.5.1 Pointer Gestures (Level A) - WCAG 2.1
	// No direct axe rule

	// 2.5.2 Pointer Cancellation (Level A) - WCAG 2.1
	// No direct axe rule

	// 2.5.3 Label in Name (Level A) - WCAG 2.1
	'label-content-name-mismatch': [{ id: '2.5.3', slug: 'label-in-name', title: 'Label in Name', level: 'A' }],

	// 2.5.4 Motion Actuation (Level A) - WCAG 2.1
	// No direct axe rule

	// 2.5.5 Target Size (Enhanced) (Level AAA) - WCAG 2.1
	// No direct axe rule for enhanced

	// 2.5.8 Target Size (Minimum) (Level AA) - WCAG 2.2
	// Note: axe uses 'target-size' for this rule

	// 3.1.1 Language of Page (Level A)
	'html-has-lang': [{ id: '3.1.1', slug: 'language-of-page', title: 'Language of Page', level: 'A' }],
	'html-lang-valid': [{ id: '3.1.1', slug: 'language-of-page', title: 'Language of Page', level: 'A' }],
	'html-xml-lang-mismatch': [{ id: '3.1.1', slug: 'language-of-page', title: 'Language of Page', level: 'A' }],

	// 3.1.2 Language of Parts (Level AA)
	'valid-lang': [{ id: '3.1.2', slug: 'language-of-parts', title: 'Language of Parts', level: 'AA' }],

	// 3.2.1 On Focus (Level A)
	// No direct axe rule

	// 3.2.2 On Input (Level A)
	'select-name': [
		{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' },
		{ id: '3.2.2', slug: 'on-input', title: 'On Input', level: 'A' },
	],

	// 3.3.1 Error Identification (Level A)
	// No direct axe rule

	// 3.3.2 Labels or Instructions (Level A)
	'form-field-multiple-labels': [{ id: '3.3.2', slug: 'labels-or-instructions', title: 'Labels or Instructions', level: 'A' }],

	// 4.1.1 Parsing (Level A) - Deprecated in WCAG 2.2
	'duplicate-id': [{ id: '4.1.1', slug: 'parsing', title: 'Parsing (Obsolete)', level: 'A' }],
	'duplicate-id-active': [{ id: '4.1.1', slug: 'parsing', title: 'Parsing (Obsolete)', level: 'A' }],
	'duplicate-id-aria': [{ id: '4.1.1', slug: 'parsing', title: 'Parsing (Obsolete)', level: 'A' }],

	// 4.1.2 Name, Role, Value (Level A)
	'aria-allowed-attr': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-allowed-role': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-hidden-body': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-hidden-focus': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-input-field-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-required-attr': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-required-children': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-required-parent': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-roles': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-valid-attr': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-valid-attr-value': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-toggle-field-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-command-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-meter-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-progressbar-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-tooltip-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-treeitem-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-labelledby-valid': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-describedby-valid': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-controls-valid': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-owns-valid': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-activedescendant-valid': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-role-redundant': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'aria-label-prohibited': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'button-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'frame-title': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'input-button-name': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],
	'frame-focusable-content': [{ id: '4.1.2', slug: 'name-role-value', title: 'Name, Role, Value', level: 'A' }],

	// 4.1.3 Status Messages (Level AA) - WCAG 2.1
	'aria-live-region-invalid': [{ id: '4.1.3', slug: 'status-messages', title: 'Status Messages', level: 'AA' }],

	// Landmark rules - map to 1.3.1 and 2.4.1
	'landmark-banner-is-top-level': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-contentinfo-is-top-level': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-main-is-top-level': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-no-duplicate-banner': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-no-duplicate-contentinfo': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-no-duplicate-main': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-one-main': [{ id: '2.4.1', slug: 'bypass-blocks', title: 'Bypass Blocks', level: 'A' }],
	'landmark-unique': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
	'landmark-complementary-is-top-level': [{ id: '1.3.1', slug: 'info-and-relationships', title: 'Info and Relationships', level: 'A' }],
};

/**
 * Custom help URLs for rules that should link to non-WCAG documentation
 * These override the default WCAG Understanding document URLs
 * 
 * References W3C ARIA in HTML specification: https://www.w3.org/TR/html-aria/
 */
export const CUSTOM_HELP_URLS: Record<string, string> = {
	// Section 3.2 - "Avoid specifying redundant roles"
	'aria-role-redundant': 'https://www.w3.org/TR/html-aria/#avoid-specifying-redundant-roles',

	// Section 3.1 - "Naming Prohibited" elements (aria-label/aria-labelledby not allowed)
	'aria-label-prohibited': 'https://www.w3.org/TR/html-aria/#docconformance-naming',

	// Section 4 - Document conformance requirements for allowed roles on HTML elements
	'aria-allowed-role': 'https://www.w3.org/TR/html-aria/#docconformance',

	// Section 4 - Document conformance requirements for allowed ARIA attributes
	'aria-allowed-attr': 'https://www.w3.org/TR/html-aria/#docconformance',

	// WAI-ARIA 1.2 spec for relationship attributes
	'aria-controls-valid': 'https://www.w3.org/TR/wai-aria-1.2/#aria-controls',
	'aria-owns-valid': 'https://www.w3.org/TR/wai-aria-1.2/#aria-owns',
	'aria-activedescendant-valid': 'https://www.w3.org/TR/wai-aria-1.2/#aria-activedescendant',
};

/**
 * Custom criterion titles for rules with custom help URLs
 */
export const CUSTOM_CRITERION_TITLES: Record<string, string> = {
	'aria-role-redundant': 'Avoid Redundant Roles',
	'aria-label-prohibited': 'Naming Prohibited',
	'aria-allowed-role': 'ARIA in HTML',
	'aria-allowed-attr': 'ARIA in HTML',
	'aria-controls-valid': 'aria-controls',
	'aria-owns-valid': 'aria-owns',
	'aria-activedescendant-valid': 'aria-activedescendant',
};

/**
 * Get W3C WCAG Understanding document URL for a rule
 */
export function getW3cHelpUrl(ruleId: string): string {
	// Check for custom help URL first
	if (CUSTOM_HELP_URLS[ruleId]) {
		return CUSTOM_HELP_URLS[ruleId];
	}
	const criteria = RULE_TO_WCAG[ruleId];
	if (criteria && criteria.length > 0) {
		const { slug } = criteria[0];
		return `https://www.w3.org/WAI/WCAG22/Understanding/${slug}.html`;
	}
	return 'https://www.w3.org/WAI/WCAG22/Understanding/';
}

/**
 * Get WCAG criterion title for a rule (for display in help links)
 */
export function getWcagCriterionTitle(ruleId: string): string | null {
	// Check for custom criterion title first
	if (CUSTOM_CRITERION_TITLES[ruleId]) {
		return CUSTOM_CRITERION_TITLES[ruleId];
	}
	const criteria = RULE_TO_WCAG[ruleId];
	if (criteria && criteria.length > 0) {
		return criteria[0].title;
	}
	return null;
}

/**
 * Get WCAG success criteria for a rule
 */
export function getWcagCriteria(ruleId: string): WcagCriterion[] {
	return RULE_TO_WCAG[ruleId] ?? [];
}

export interface Guidance {
	ruleId: string;
	category: IssueCategory;
	wcag?: WcagTag[];
	whatToDo: string[];
}

export const GUIDANCE: Record<string, Guidance> = {
	// Labels
	'label': {
		ruleId: 'label',
		category: 'Labels',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a visible <label> element associated with the form control',
			'Use the "for" attribute on the label matching the input\'s "id"',
			'Alternatively, wrap the input inside the <label> element',
		],
	},
	'label-title-only': {
		ruleId: 'label-title-only',
		category: 'Labels',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a visible label in addition to the title attribute',
			'The title attribute alone is not accessible to all users',
		],
	},
	'label-content-name-mismatch': {
		ruleId: 'label-content-name-mismatch',
		category: 'Labels',
		wcag: ['wcag21a'],
		whatToDo: [
			'Ensure the accessible name contains the visible text',
			'The aria-label should start with or contain the visible label text',
		],
	},

	// Images
	'image-alt': {
		ruleId: 'image-alt',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add an alt attribute describing the image content',
			'For decorative images, use an empty alt="" attribute',
			'Keep alt text concise and descriptive (under 125 characters)',
		],
	},
	'image-redundant-alt': {
		ruleId: 'image-redundant-alt',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove redundant words like "image of" or "picture of"',
			'Screen readers already announce the element as an image',
		],
	},
	'input-image-alt': {
		ruleId: 'input-image-alt',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add an alt attribute to the image input',
			'Describe the action the button performs, not the image',
		],
	},
	'role-img-alt': {
		ruleId: 'role-img-alt',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add aria-label or aria-labelledby to elements with role="img"',
			'Provide a text description of the image content',
		],
	},
	'svg-img-alt': {
		ruleId: 'svg-img-alt',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a <title> element as the first child of the SVG',
			'Or use aria-label to provide an accessible name',
			'For decorative SVGs, use aria-hidden="true"',
		],
	},
	'image-alt-suspicious': {
		ruleId: 'image-alt-suspicious',
		category: 'Images',
		wcag: ['wcag2a'],
		whatToDo: [
			'Replace the alt text with a meaningful description of the image',
			'Alt text should describe the image content or purpose, not the filename',
			'For decorative images, use an empty alt="" attribute instead',
			'Avoid auto-generated values like filenames, numbers, or placeholder text',
		],
	},
	'button-icon-only': {
		ruleId: 'button-icon-only',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add aria-label describing the button action (e.g., aria-label="Notifications")',
			'Or add a title attribute as a fallback',
			'Screen readers cannot convey meaning from emoji or icon characters alone',
			'The label should describe what the button does, not what icon it shows',
		],
	},
	'link-icon-only': {
		ruleId: 'link-icon-only',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add aria-label describing the link destination (e.g., aria-label="Settings")',
			'Or add a title attribute as a fallback',
			'Screen readers cannot convey meaning from emoji or icon characters alone',
			'The label should describe where the link goes, not what icon it shows',
		],
	},
	'document-title-descriptive': {
		ruleId: 'document-title-descriptive',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Use a descriptive page title that identifies the page content',
			'Avoid generic titles like "Page", "Home", or "Untitled"',
			'Good titles help users identify the page in browser tabs and history',
		],
	},
	'click-events-have-key-events': {
		ruleId: 'click-events-have-key-events',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Use a <button> or <a> element instead of a clickable div/span',
			'If you must use a div/span, add role="button" and tabindex="0"',
			'Add keyboard event handlers (onkeydown/onkeyup) to handle Enter/Space',
			'Ensure the element is focusable and operable via keyboard',
		],
	},
	'aria-labelledby-valid': {
		ruleId: 'aria-labelledby-valid',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure the ID(s) referenced by aria-labelledby exist on the page',
			'Check for typos in the ID references',
			'The referenced element(s) should contain visible text',
		],
	},
	'aria-describedby-valid': {
		ruleId: 'aria-describedby-valid',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure the ID(s) referenced by aria-describedby exist on the page',
			'Check for typos in the ID references',
			'The referenced element(s) should contain descriptive text',
		],
	},
	'aria-controls-valid': {
		ruleId: 'aria-controls-valid',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure the ID(s) referenced by aria-controls exist on the page',
			'Check for typos in the ID references',
			'aria-controls identifies the element(s) controlled by the current element',
		],
	},
	'aria-owns-valid': {
		ruleId: 'aria-owns-valid',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure the ID(s) referenced by aria-owns exist on the page',
			'Check for typos in the ID references',
			'aria-owns creates parent/child relationships in the accessibility tree',
			'Invalid references break the accessibility tree structure',
		],
	},
	'aria-activedescendant-valid': {
		ruleId: 'aria-activedescendant-valid',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure the ID referenced by aria-activedescendant exists on the page',
			'The referenced element must be a DOM descendant or owned via aria-owns',
			'aria-activedescendant is used for keyboard focus management in composite widgets',
		],
	},
	'aria-role-redundant': {
		ruleId: 'aria-role-redundant',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove the redundant role attribute',
			'HTML elements already have implicit roles (e.g., button has role="button")',
			'Adding the same role explicitly is unnecessary and adds code bloat',
		],
	},
	'aria-label-prohibited': {
		ruleId: 'aria-label-prohibited',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove aria-label or aria-labelledby from this element',
			'Use on interactive elements (links, buttons, form controls) instead',
			'Elements with role="none" or role="presentation" cannot have accessible names',
			'Generic elements like div/span without a role do not support accessible names',
		],
	},

	// ARIA
	'aria-allowed-attr': {
		ruleId: 'aria-allowed-attr',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove the invalid ARIA attribute from this element',
			'Check the element\'s role to see which ARIA attributes are allowed',
		],
	},
	'aria-allowed-role': {
		ruleId: 'aria-allowed-role',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove the invalid role attribute',
			'Use a role that is permitted on this element type',
		],
	},
	'aria-hidden-body': {
		ruleId: 'aria-hidden-body',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove aria-hidden from the body element',
			'This makes the entire page inaccessible to screen readers',
		],
	},
	'aria-hidden-focus': {
		ruleId: 'aria-hidden-focus',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove aria-hidden from focusable elements',
			'Or make the element non-focusable with tabindex="-1"',
		],
	},
	'aria-input-field-name': {
		ruleId: 'aria-input-field-name',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add an accessible name using aria-label or aria-labelledby',
			'Or associate a visible label with the input',
		],
	},
	'aria-required-attr': {
		ruleId: 'aria-required-attr',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add the required ARIA attribute(s) for this role',
			'Check the ARIA specification for required attributes',
		],
	},
	'aria-required-children': {
		ruleId: 'aria-required-children',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add the required child elements with appropriate roles',
			'Check ARIA specification for required child roles',
		],
	},
	'aria-required-parent': {
		ruleId: 'aria-required-parent',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Wrap this element in a parent with the required role',
			'Check ARIA specification for required parent roles',
		],
	},
	'aria-roles': {
		ruleId: 'aria-roles',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Use a valid ARIA role value',
			'Check the ARIA specification for valid role names',
		],
	},
	'aria-valid-attr': {
		ruleId: 'aria-valid-attr',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Fix the ARIA attribute name (check for typos)',
			'Ensure the attribute name matches the ARIA specification',
		],
	},
	'aria-valid-attr-value': {
		ruleId: 'aria-valid-attr-value',
		category: 'ARIA',
		wcag: ['wcag2a'],
		whatToDo: [
			'Use a valid value for this ARIA attribute',
			'Check the ARIA specification for allowed values',
		],
	},

	// Landmarks
	'landmark-banner-is-top-level': {
		ruleId: 'landmark-banner-is-top-level',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Move the banner landmark to be a direct child of body',
			'Banner (header) should not be nested in other landmarks',
		],
	},
	'landmark-contentinfo-is-top-level': {
		ruleId: 'landmark-contentinfo-is-top-level',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Move the contentinfo landmark to be a direct child of body',
			'Contentinfo (footer) should not be nested in other landmarks',
		],
	},
	'landmark-main-is-top-level': {
		ruleId: 'landmark-main-is-top-level',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Move the main landmark to be a direct child of body',
			'Main should not be nested in other landmarks',
		],
	},
	'landmark-no-duplicate-banner': {
		ruleId: 'landmark-no-duplicate-banner',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove duplicate banner landmarks',
			'A page should have only one banner (header) landmark',
		],
	},
	'landmark-no-duplicate-contentinfo': {
		ruleId: 'landmark-no-duplicate-contentinfo',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove duplicate contentinfo landmarks',
			'A page should have only one contentinfo (footer) landmark',
		],
	},
	'landmark-no-duplicate-main': {
		ruleId: 'landmark-no-duplicate-main',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Remove duplicate main landmarks',
			'A page should have only one main landmark',
		],
	},
	'landmark-one-main': {
		ruleId: 'landmark-one-main',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a <main> element or role="main" to identify the main content',
			'This helps screen reader users navigate to main content quickly',
		],
	},
	'landmark-unique': {
		ruleId: 'landmark-unique',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add unique aria-label to distinguish duplicate landmarks',
			'Each landmark of the same type should have a unique name',
		],
	},
	'region': {
		ruleId: 'region',
		category: 'Landmarks',
		wcag: ['wcag2a'],
		whatToDo: [
			'Wrap page content in landmark regions',
			'Use semantic elements like header, main, nav, aside, footer',
		],
	},

	// Other common rules
	'button-name': {
		ruleId: 'button-name',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add text content to the button',
			'Or use aria-label to provide an accessible name',
			'Icon-only buttons need aria-label describing the action',
		],
	},
	'document-title': {
		ruleId: 'document-title',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a <title> element to the <head> of the document',
			'The title should describe the page content or purpose',
		],
	},
	'duplicate-id': {
		ruleId: 'duplicate-id',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure all id attributes are unique on the page',
			'Duplicate IDs cause issues with label associations and ARIA references',
		],
	},
	'duplicate-id-active': {
		ruleId: 'duplicate-id-active',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure all id attributes on active elements are unique',
			'Duplicate IDs on focusable elements cause navigation issues',
		],
	},
	'duplicate-id-aria': {
		ruleId: 'duplicate-id-aria',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure all id attributes referenced by ARIA are unique',
			'ARIA references (aria-labelledby, etc.) may point to wrong elements',
		],
	},
	'html-has-lang': {
		ruleId: 'html-has-lang',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a lang attribute to the <html> element',
			'Use a valid language code (e.g., lang="en")',
		],
	},
	'html-lang-valid': {
		ruleId: 'html-lang-valid',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Use a valid language code in the lang attribute',
			'Common codes: en, es, fr, de, zh, ja, ko',
		],
	},
	'link-name': {
		ruleId: 'link-name',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add descriptive text content to the link',
			'Or use aria-label for icon-only links',
			'Avoid generic text like "click here" or "read more"',
		],
	},
	'list': {
		ruleId: 'list',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Ensure list contains only valid child elements',
			'<ul> and <ol> should only contain <li> elements',
		],
	},
	'listitem': {
		ruleId: 'listitem',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Wrap <li> elements in a <ul> or <ol> parent',
			'List items must be contained in a list element',
		],
	},
	'meta-viewport': {
		ruleId: 'meta-viewport',
		category: 'Other',
		wcag: ['wcag2aa'],
		whatToDo: [
			'Remove maximum-scale or user-scalable=no from viewport meta',
			'Users must be able to zoom the page for accessibility',
		],
	},
	'tabindex': {
		ruleId: 'tabindex',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Avoid using tabindex values greater than 0',
			'Use tabindex="0" for custom interactive elements',
			'Use tabindex="-1" only for programmatic focus',
		],
	},
	'frame-title': {
		ruleId: 'frame-title',
		category: 'Other',
		wcag: ['wcag2a'],
		whatToDo: [
			'Add a title attribute to the <iframe> element',
			'The title should describe the content or purpose of the frame',
			'Example: <iframe title="Video player" src="...">',
		],
	},
};

export function getGuidance(ruleId: string): Guidance | undefined {
	return GUIDANCE[ruleId];
}

export function getCategoryForRule(ruleId: string): IssueCategory {
	// Check explicit mapping first
	const guidance = GUIDANCE[ruleId];
	if (guidance) {
		return guidance.category;
	}

	// Derive category from rule ID pattern
	if (ruleId.startsWith('label') || ruleId.includes('label')) {
		return 'Labels';
	}
	if (ruleId.startsWith('image') || ruleId.includes('alt') || ruleId.includes('img')) {
		return 'Images';
	}
	if (ruleId.startsWith('aria')) {
		return 'ARIA';
	}
	if (ruleId.startsWith('landmark') || ruleId.startsWith('region')) {
		return 'Landmarks';
	}

	return 'Other';
}

export function getDefaultWhatToDo(_ruleId: string): string[] {
	return [
		'Review the WCAG documentation for this accessibility issue',
		'Check the element and its context for accessibility issues',
		'Consult WCAG guidelines for proper implementation',
	];
}
