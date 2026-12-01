/**
 * Rule: aria-owns-valid
 * Ensures aria-owns references valid, existing element IDs
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaOwnsValid(): RuleViolation | null {
    const elements = document.querySelectorAll('[aria-owns]');
    const invalid = Array.from(elements).filter(el => {
        const ids = el.getAttribute('aria-owns')?.split(/\s+/) || [];
        return ids.some(id => id && !document.getElementById(id));
    });

    if (!invalid.length) return null;

    return {
        ruleId: 'aria-owns-valid',
        help: 'aria-owns must reference existing elements',
        description: 'Ensures aria-owns references valid, existing element IDs.',
        impact: 'critical',
        nodes: invalid.map(el => {
            const ids = el.getAttribute('aria-owns')?.split(/\s+/) || [];
            const missingIds = ids.filter(id => id && !document.getElementById(id));
            return {
                element: el,
                target: getSelector(el),
                failureSummary: `aria-owns references non-existent ID(s): ${missingIds.join(', ')}`,
            };
        }),
    };
}

