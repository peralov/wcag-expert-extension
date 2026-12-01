/**
 * Rule: aria-role-redundant
 * Elements should not have ARIA roles that match their implicit semantics
 * Reference: https://www.w3.org/TR/html-aria/#avoid-specifying-redundant-roles
 */

import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

// Redundant role mappings (element already has this role natively)
const REDUNDANT_ROLES: Record<string, string[]> = {
    'a': ['link'],
    'button': ['button'],
    'article': ['article'],
    'aside': ['complementary'],
    'footer': ['contentinfo'],
    'form': ['form'],
    'header': ['banner'],
    'main': ['main'],
    'nav': ['navigation'],
    'section': ['region'],
    'ul': ['list'],
    'ol': ['list'],
    'li': ['listitem'],
    'table': ['table'],
    'tr': ['row'],
    'td': ['cell'],
    'th': ['columnheader', 'rowheader'],
    'img': ['img'],
    'input': ['textbox', 'checkbox', 'radio', 'button'],
    'select': ['listbox', 'combobox'],
    'textarea': ['textbox'],
    'dialog': ['dialog'],
    'details': ['group'],
    'summary': ['button'],
    'progress': ['progressbar'],
    'meter': ['meter'],
};

export function checkAriaRoleRedundant(): RuleViolation | null {
    const elements = document.querySelectorAll('[role]');
    const redundant = Array.from(elements).filter(el => {
        const tagName = el.tagName.toLowerCase();
        const role = el.getAttribute('role')?.toLowerCase();
        const redundantRoles = REDUNDANT_ROLES[tagName];
        return redundantRoles && role && redundantRoles.includes(role);
    });

    if (!redundant.length) return null;

    return {
        ruleId: 'aria-role-redundant',
        help: 'Avoid redundant ARIA roles',
        description: 'Elements should not have ARIA roles that match their implicit semantics.',
        impact: 'minor',
        nodes: redundant.map(el => ({
            element: el,
            target: getSelector(el),
            failureSummary: `Element <${el.tagName.toLowerCase()}> has redundant role="${el.getAttribute('role')}"`,
        })),
    };
}

