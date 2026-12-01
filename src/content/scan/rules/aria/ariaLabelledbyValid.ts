/**
 * Rule: aria-labelledby-valid
 * Ensures aria-labelledby references valid, existing element IDs
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaLabelledbyValid(): RuleViolation | null {
    const elements = document.querySelectorAll('[aria-labelledby]');
    const invalid = Array.from(elements).filter(el => {
        const ids = el.getAttribute('aria-labelledby')?.split(/\s+/) || [];
        return ids.some(id => id && !document.getElementById(id));
    });

    if (!invalid.length) return null;

    return {
        ruleId: 'aria-labelledby-valid',
        help: 'aria-labelledby must reference existing elements',
        description: 'Ensures aria-labelledby references valid, existing element IDs.',
        impact: 'serious',
        nodes: invalid.map(el => {
            const ids = el.getAttribute('aria-labelledby')?.split(/\s+/) || [];
            const missingIds = ids.filter(id => id && !document.getElementById(id));
            return {
                element: el,
                target: getSelector(el),
                failureSummary: `aria-labelledby references non-existent ID(s): ${missingIds.join(', ')}`,
            };
        }),
    };
}

