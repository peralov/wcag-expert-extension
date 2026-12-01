/**
 * Rule: image-alt-suspicious
 * Image alt text should be descriptive, not auto-generated or placeholder
 * WCAG: 1.1.1 Non-text Content
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

const PLACEHOLDER_ALT_TEXTS = [
	'image', 'photo', 'picture', 'img', 'pic', 'untitled',
	'graphic', 'icon', 'logo', 'banner', 'placeholder',
];

interface SuspiciousAlt {
	element: Element;
	reason: string;
}

function isSuspiciousAlt(alt: string): string | null {
	// Empty alt (may be incorrectly marked as decorative)
	if (!alt) {
		return 'Alt text is empty - verify image is purely decorative';
	}

	// Number-only alt text
	if (/^\d+$/.test(alt)) {
		return `Alt text "${alt}" contains only numbers`;
	}

	// Filename-like alt text (with image extensions)
	if (/\.(jpe?g|png|gif|webp|svg|bmp|ico|tiff?|avif|heic)$/i.test(alt)) {
		return `Alt text "${alt}" appears to be a filename`;
	}

	// Dash-separated words (like "hero-banner-image")
	if (/^[a-z0-9]+(-[a-z0-9]+)+$/i.test(alt) && alt.includes('-')) {
		return `Alt text "${alt}" uses dashes instead of spaces`;
	}

	// Underscore-separated words (like "hero_banner_image")
	if (/^[a-z0-9]+(_[a-z0-9]+)+$/i.test(alt) && alt.includes('_')) {
		return `Alt text "${alt}" uses underscores instead of spaces`;
	}

	// Common placeholder/meaningless alt text
	if (PLACEHOLDER_ALT_TEXTS.includes(alt.toLowerCase())) {
		return `Alt text "${alt}" is a generic placeholder`;
	}

	// UUID/hash-like strings (common in CMS-generated content)
	if (/^[a-f0-9]{8,}$/i.test(alt.replace(/[-_]/g, ''))) {
		return `Alt text "${alt}" appears to be a hash or ID`;
	}

	return null;
}

export function checkImageAltSuspicious(): RuleViolation | null {
	const images = document.querySelectorAll('img[alt]');
	const suspicious: SuspiciousAlt[] = [];

	for (const img of images) {
		const alt = img.getAttribute('alt')?.trim() ?? '';
		const reason = isSuspiciousAlt(alt);
		if (reason) {
			suspicious.push({ element: img, reason });
		}
	}

	if (!suspicious.length) return null;

	return {
		ruleId: 'image-alt-suspicious',
		help: 'Image alt text should be descriptive',
		description: 'Ensures <img> elements have meaningful alternate text, not auto-generated or placeholder values.',
		impact: 'moderate',
		nodes: suspicious.map(({ element, reason }) => ({
			element,
			target: getSelector(element),
			failureSummary: reason,
		})),
	};
}

