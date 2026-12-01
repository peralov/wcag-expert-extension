/**
 * Shared utilities for accessibility rules
 */

/**
 * Generate a CSS selector for an element
 */
export function getSelector(el: Element): string {
	if (el.id) return `#${el.id}`;
	const tag = el.tagName.toLowerCase();
	const classes = Array.from(el.classList).slice(0, 2).join('.');
	return classes ? `${tag}.${classes}` : tag;
}

/**
 * Regex to detect strings that are only emoji/symbols (no regular text)
 */
const ICON_ONLY_REGEX = /^[\s\p{Emoji}\p{Emoji_Presentation}\p{Extended_Pictographic}\p{Symbol}\p{Punctuation}]+$/u;

/**
 * Check if text content is icon-only (emoji, symbols, single characters)
 */
export function isIconOnlyText(text: string): boolean {
	const trimmed = text.trim();
	if (!trimmed) return false;

	// Check if it matches emoji/symbol pattern
	if (ICON_ONLY_REGEX.test(trimmed)) {
		return true;
	}

	// Single characters are icon-like (e.g., "X", "+", "-", "1")
	if (trimmed.length === 1) {
		return true;
	}

	// Two-character strings that aren't words (e.g., "<<", ">>", "->")
	if (trimmed.length === 2) {
		const hasLetters = /[a-zA-Z]/.test(trimmed);
		const hasNumbers = /[0-9]/.test(trimmed);
		// All symbols/punctuation
		if (!hasLetters && !hasNumbers) {
			return true;
		}
		// Same character repeated (like "<<" or ">>")
		if (trimmed[0] === trimmed[1]) {
			return true;
		}
	}

	return false;
}

/**
 * Check if an element has an accessible name via ARIA or title
 */
export function hasAccessibleName(el: Element): boolean {
	return !!(
		el.getAttribute('aria-label') ||
		el.getAttribute('aria-labelledby') ||
		el.getAttribute('title')
	);
}

/**
 * Check if an element has an image with alt text
 */
export function hasImageWithAlt(el: Element): boolean {
	return !!el.querySelector('img[alt]:not([alt=""])');
}

