/**
 * All native accessibility rules organized by category
 *
 * Each rule is a single function that returns a RuleViolation or null.
 * Rules that return multiple violations return RuleViolation[].
 */

import type { RuleViolation } from '../types';

// ARIA rules
import {
	checkAriaControlsValid,
	checkAriaOwnsValid,
	checkAriaActivedescendantValid,
	checkAriaLabelledbyValid,
	checkAriaDescribedbyValid,
	checkAriaRoleRedundant,
	checkAriaLabelProhibited,
	checkAriaHiddenFocus,
} from './aria';

// Keyboard rules
import {
	checkTabindex,
	checkClickEventsHaveKeyEvents,
} from './keyboard';

// Image rules
import {
	checkImageAlt,
	checkImageAltSuspicious,
	checkSvgImgAlt,
	checkObjectAlt,
} from './images';

// Button rules
import {
	checkButtonName,
	checkButtonIconOnly,
} from './buttons';

// Link rules
import {
	checkLinkName,
	checkLinkIconOnly,
} from './links';

// Document rules
import {
	checkHtmlHasLang,
	checkDocumentTitle,
	checkDocumentTitleDescriptive,
	checkMetaViewport,
} from './document';

// Form rules
import { checkLabel } from './forms';

// Heading rules
import {
	checkEmptyHeading,
	checkHeadingOrder,
} from './headings';

// ID rules
import { checkDuplicateId } from './ids';

// Frame rules
import { checkFrameTitle } from './frames';

// Table rules
import {
	checkTdHeadersAttr,
	checkThHasDataCells,
} from './tables';

// Media rules
import {
	checkNoAutoplayAudio,
	checkBlink,
} from './media';

/**
 * Run all native accessibility rules and collect violations
 */
export function runAllRules(): RuleViolation[] {
	const violations: RuleViolation[] = [];

	// Helper to add non-null violations
	const addViolation = (result: RuleViolation | null) => {
		if (result) violations.push(result);
	};

	// Helper to add array of violations
	const addViolations = (results: RuleViolation[]) => {
		violations.push(...results);
	};

	// ARIA rules
	addViolation(checkAriaControlsValid());
	addViolation(checkAriaOwnsValid());
	addViolation(checkAriaActivedescendantValid());
	addViolation(checkAriaLabelledbyValid());
	addViolation(checkAriaDescribedbyValid());
	addViolation(checkAriaRoleRedundant());
	addViolation(checkAriaLabelProhibited());
	addViolation(checkAriaHiddenFocus());

	// Keyboard rules
	addViolation(checkTabindex());
	addViolation(checkClickEventsHaveKeyEvents());

	// Image rules
	addViolation(checkImageAlt());
	addViolation(checkImageAltSuspicious());
	addViolation(checkSvgImgAlt());
	addViolation(checkObjectAlt());

	// Button rules
	addViolation(checkButtonName());
	addViolation(checkButtonIconOnly());

	// Link rules (returns array)
	addViolations(checkLinkName());
	addViolation(checkLinkIconOnly());

	// Document rules
	addViolation(checkHtmlHasLang());
	addViolation(checkDocumentTitle());
	addViolation(checkDocumentTitleDescriptive());
	addViolation(checkMetaViewport());

	// Form rules (returns array)
	addViolations(checkLabel());

	// Heading rules
	addViolation(checkEmptyHeading());
	addViolation(checkHeadingOrder());

	// ID rules
	addViolation(checkDuplicateId());

	// Frame rules
	addViolation(checkFrameTitle());

	// Table rules
	addViolation(checkTdHeadersAttr());
	addViolation(checkThHasDataCells());

	// Media rules
	addViolation(checkNoAutoplayAudio());
	addViolation(checkBlink());

	return violations;
}

// Re-export all rules for direct access if needed
export * from './aria';
export * from './keyboard';
export * from './images';
export * from './buttons';
export * from './links';
export * from './document';
export * from './forms';
export * from './headings';
export * from './ids';
export * from './frames';
export * from './tables';
export * from './media';

