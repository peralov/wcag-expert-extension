/**
 * Rule: tabindex
 * Elements should not have tabindex greater than zero
 * WCAG: 2.4.3 Focus Order
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkTabindex(): RuleViolation | null {
    const elements = document.querySelectorAll('[tabindex]');
    const invalid = Array.from(elements).filter(el => {
        const val = parseInt(el.getAttribute('tabindex') || '0');
        return val > 0;
    });

    if (!invalid.length) return null;

    return {
        ruleId: 'tabindex',
        help: 'Elements should not have tabindex greater than zero',
        description: 'Ensures tabindex attribute values are not greater than 0.',
        impact: 'serious',
        nodes: invalid.map(el => ({
            element: el,
            target: getSelector(el),
            failureSummary: `Element has tabindex="${el.getAttribute('tabindex')}" which disrupts natural tab order`,
        })),
    };
}
