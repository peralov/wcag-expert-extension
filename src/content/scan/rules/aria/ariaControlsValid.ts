/**
 * Rule: aria-controls-valid
 * Ensures aria-controls references valid, existing element IDs
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaControlsValid(): RuleViolation | null {
    const elements = document.querySelectorAll('[aria-controls]');
    const invalid = Array.from(elements).filter(el => {
        const ids = el.getAttribute('aria-controls')?.split(/\s+/) || [];
        return ids.some(id => id && !document.getElementById(id));
    });

    if (!invalid.length) return null;

    return {
        ruleId: 'aria-controls-valid',
        help: 'aria-controls must reference existing elements',
        description: 'Ensures aria-controls references valid, existing element IDs.',
        impact: 'serious',
        nodes: invalid.map(el => {
            const ids = el.getAttribute('aria-controls')?.split(/\s+/) || [];
            const missingIds = ids.filter(id => id && !document.getElementById(id));
            return {
                element: el,
                target: getSelector(el),
                failureSummary: `aria-controls references non-existent ID(s): ${missingIds.join(', ')}`,
            };
        }),
    };
}

