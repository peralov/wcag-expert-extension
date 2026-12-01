/**
 * Rule: aria-describedby-valid
 * Ensures aria-describedby references valid, existing element IDs
 * WCAG: 4.1.2 Name, Role, Value
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkAriaDescribedbyValid(): RuleViolation | null {
    const elements = document.querySelectorAll('[aria-describedby]');
    const invalid = Array.from(elements).filter(el => {
        const ids = el.getAttribute('aria-describedby')?.split(/\s+/) || [];
        return ids.some(id => id && !document.getElementById(id));
    });

    if (!invalid.length) return null;

    return {
        ruleId: 'aria-describedby-valid',
        help: 'aria-describedby must reference existing elements',
        description: 'Ensures aria-describedby references valid, existing element IDs.',
        impact: 'serious',
        nodes: invalid.map(el => {
            const ids = el.getAttribute('aria-describedby')?.split(/\s+/) || [];
            const missingIds = ids.filter(id => id && !document.getElementById(id));
            return {
                element: el,
                target: getSelector(el),
                failureSummary: `aria-describedby references non-existent ID(s): ${missingIds.join(', ')}`,
            };
        }),
    };
}

