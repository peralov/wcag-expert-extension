/**
 * Rule: no-autoplay-audio
 * Audio or video elements should not autoplay without user consent
 * WCAG: 1.4.2 Audio Control
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkNoAutoplayAudio(): RuleViolation | null {
	const media = document.querySelectorAll('video[autoplay], audio[autoplay]');
	const audible = Array.from(media).filter(el => !el.hasAttribute('muted'));

	if (!audible.length) return null;

	return {
		ruleId: 'no-autoplay-audio',
		help: 'Audio or video elements should not autoplay without user consent',
		description: 'Ensures media elements do not autoplay audio.',
		impact: 'moderate',
		nodes: audible.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Media autoplays without being muted',
		})),
	};
}

