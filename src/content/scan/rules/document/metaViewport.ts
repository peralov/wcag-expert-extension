/**
 * Rule: meta-viewport
 * Zooming and scaling must not be disabled
 * WCAG: 1.4.4 Resize Text
 */

import type { RuleViolation } from '../../types';

export function checkMetaViewport(): RuleViolation | null {
	const meta = document.querySelector('meta[name="viewport"]');
	if (!meta) return null;

	const content = meta.getAttribute('content') || '';
	const disablesZoom =
		content.includes('user-scalable=no') ||
		content.includes('user-scalable=0') ||
		/maximum-scale\s*=\s*1(\.0)?(?!\d)/.test(content);

	if (!disablesZoom) return null;

	return {
		ruleId: 'meta-viewport',
		help: 'Zooming and scaling must not be disabled',
		description: 'Ensures meta viewport does not disable text scaling and zooming.',
		impact: 'critical',
		nodes: [{
			element: meta,
			target: 'meta[name="viewport"]',
			failureSummary: 'Viewport disables user zoom/scale',
		}],
	};
}

