# Detailed Implementation Instructions

## 1. Vite & Build Setup

### Entry Points Configuration

Configure Vite with multiple entry points:

-   `src/background/sw.ts` → `dist/background/sw.js`
-   `src/content/index.ts` → `dist/content/index.js`
-   `src/ui/index.html` + `src/ui/main.ts` → `dist/src/ui/index.html` + assets

### Build Requirements

Build should be MV3-friendly:

-   No HTML entry for background; background is pure TS → JS
-   Content script output referenced by background's `chrome.scripting.executeScript`
-   Use relative paths (`base: './'`) for assets

### package.json

**Scripts:**

-   `dev` - Watch mode build
-   `build` - Production build
-   `preview` - Preview built files
-   `lint` / `lint:fix` - ESLint
-   `stylelint` / `stylelint:fix` - Stylelint
-   `check` - Run all linters

**Dependencies:**

-   `vue`
-   `axe-core`

**DevDependencies:**

-   `vite`, `@vitejs/plugin-vue`
-   `typescript`, `@types/chrome`
-   ESLint stack (`eslint`, `@typescript-eslint/*`, `eslint-plugin-vue`, `vue-eslint-parser`)
-   Stylelint stack (`stylelint`, `stylelint-config-standard-scss`, `@stylistic/stylelint-plugin`)
-   `sass`, `postcss`, `postcss-scss`

---

## 2. Manifest (MV3)

**File:** `public/manifest.json`

```json
{
	"manifest_version": 3,
	"name": "WCAG Expert",
	"version": "1.0.0",
	"description": "WCAG 2.2 A/AA/AAA accessibility inspector",
	"background": {
		"service_worker": "background/sw.js",
		"type": "module"
	},
	"action": {},
	"permissions": ["scripting", "activeTab", "storage"],
	"web_accessible_resources": [
		{
			"resources": [
				"src/ui/index.html",
				"assets/*",
				"content/styles.css"
			],
			"matches": ["<all_urls>"]
		}
	]
}
```

---

## 3. Background Service Worker

**File:** `src/background/sw.ts`

### Action Click Handler

On `chrome.action.onClicked`:

-   Inject content script via `chrome.scripting.executeScript`
-   Inject content styles via `chrome.scripting.insertCSS`
-   Send `TOGGLE_UI` message

### Port Routing

-   Accept ports with `port.name === "ui"` and `"content"`
-   Store ports in `Map<number, { ui?: Port; content?: Port }>` keyed by `tabId`
-   Forward messages between UI and content for same tab
-   Clean up on disconnect

---

## 4. Content Script

**File:** `src/content/index.ts`

### Local State

-   `mounted: boolean`
-   `dockPosition: "right" | "bottom"`
-   `overlay`, `highlighter`, `inspectMode`, `pageObserver` handles
-   `lastScan: ScanResult | null`
-   `nodeIssues: Record<string, NodeIssues>`
-   `selectedNodeId: string | null`

### Message Handling

Handle messages from UI via background:

-   `RUN_SCAN` → run axe, normalize, send `SCAN_RESULT`
-   `START_INSPECT` / `STOP_INSPECT` → toggle inspect mode
-   `SELECT_NODE_BY_ID` → highlight node, send `SELECTION_CHANGED`
-   `SCROLL_TO_NODE` → scroll element into view
-   `INSPECT_NODE` → scroll and briefly highlight
-   `CLEAR_SELECTION` → clear highlight
-   `EXPORT_JSON` → stringify scan, send `EXPORT_JSON_RESULT`
-   `CLOSE_UI` → teardown
-   `TOGGLE_DOCK` → update dock position

---

## 5. Axe Runner & Normalization

### Axe Runner

**File:** `src/content/scan/axeRunner.ts`

```typescript
const WCAG_TAGS = [
	'wcag2a',
	'wcag2aa',
	'wcag2aaa',
	'wcag21a',
	'wcag21aa',
	'wcag21aaa',
	'wcag22a',
	'wcag22aa',
	'wcag22aaa',
];

const EXCLUDED_RULES = [];

const EXCLUDED_SELECTORS = [
	['#wcag-expert-root'],
	['#wcag-expert-frame'],
	['.wcag-expert-highlight-box'],
];

export async function runAxeScan(): Promise<axe.AxeResults> {
	return axe.run(document, {
		runOnly: { type: 'tag', values: [...WCAG_TAGS] },
		rules: Object.fromEntries(
			EXCLUDED_RULES.map((rule) => [rule, { enabled: false }])
		),
		exclude: EXCLUDED_SELECTORS,
	});
}
```

### Normalization

**File:** `src/content/scan/normalize.ts`

-   Group violations by node
-   Filter out WCAG Expert's own elements
-   Assign `data-wcag-expert-node-id` to each affected element
-   Map to typed `ScanResult` structure

---

## 5.1 Native Accessibility Rules

Fast DOM-based rules that run before axe-core for instant feedback.

### Architecture

**Directory:** `src/content/scan/rules/`

Rules are organized by category, with each rule in its own file:

```
rules/
  index.ts              # Runs all rules, exports runAllRules()
  types.ts              # RuleViolation, RuleViolationNode types
  utils/index.ts        # Shared utilities
  aria/                 # ARIA validation (8 rules)
  buttons/              # Button accessibility (2 rules)
  document/             # Document-level (4 rules)
  forms/                # Form labels (1 rule)
  frames/               # iframe titles (1 rule)
  headings/             # Heading structure (2 rules)
  ids/                  # ID uniqueness (1 rule)
  images/               # Image alt text (4 rules)
  keyboard/             # Keyboard accessibility (2 rules)
  links/                # Link text (2 rules)
  media/                # Audio/video (2 rules)
  tables/               # Table structure (2 rules)
```

### Creating a New Rule

Each rule file exports a single function that returns `RuleViolation | null`:

```typescript
// src/content/scan/rules/category/myRule.ts
import type { RuleViolation } from '../../types';
import { getSelector } from '../../utils';

export function checkMyRule(): RuleViolation | null {
	const elements = document.querySelectorAll('...');
	const invalid = Array.from(elements).filter(el => /* check */);

	if (!invalid.length) return null;

	return {
		ruleId: 'my-rule',
		help: 'Short description of the issue',
		description: 'Longer explanation of what is wrong.',
		impact: 'serious', // critical | serious | moderate | minor
		nodes: invalid.map(el => ({
			element: el,
			target: getSelector(el),
			failureSummary: 'Why this element fails',
		})),
	};
}
```

Then add to the category's `index.ts` and register in `rules/index.ts`.

### Shared Utilities

**File:** `src/content/scan/utils/index.ts`

-   `getSelector(el)` - Generate CSS selector for an element
-   `isIconOnlyText(text)` - Check if text is emoji/symbol only
-   `hasAccessibleName(el)` - Check for aria-label/title
-   `hasImageWithAlt(el)` - Check for img with alt text

---

## 6. Vue UI

### Component Structure

**File:** `src/ui/App.vue` - Main orchestrator

Separate components for each section:

-   `WcagExpertHeader.vue` - Title and control buttons
-   `PageChangedBanner.vue` - Rescan notification
-   `ScanSummary.vue` - Issues and elements count
-   `AffectedElements.vue` - Clickable list of affected nodes
-   `SelectedElement.vue` - Selected element details
-   `IssuesList.vue` - Issues for selected element
-   `EmptyState.vue` - No issues message
-   `ExportPreview.vue` - JSON export preview

### Store

**File:** `src/ui/state/store.ts`

Composition API reactive state:

-   `tabId`, `dockPosition`, `scanning`, `scan`
-   `selectedNode`, `selectedIssues`
-   `pageChanged`, `inspectActive`, `lastExportJson`

Helper methods:

-   `getAffectedNodes()` - Returns nodes sorted by highest impact
-   `getTotalIssueCount()`, `getAffectedNodeCount()`

---

## 7. Styling

### CSS Variables

All tokens in `_variables.scss` as CSS custom properties:

```scss
:root {
	--sr-color-bg: #1f1f1f;
	--sr-color-accent: #0078d4;
	--sr-font-size-base: 13px;
	--sr-spacing-md: 12px;
	// ... etc
}
```

### File Structure

-   `main.scss` - Imports all partials
-   `_variables.scss` - CSS custom properties in `:root`
-   `_base.scss` - Reset, typography, scrollbars
-   `_layout.scss` - Root container, iframe, highlight box
-   `_components.scss` - Buttons, sections, lists, issues
-   `_states.scss` - Scanning, inspecting states

### Content Styles

**File:** `src/content/styles.scss`

Separate styles injected into host page for:

-   `.wcag-expert-root`, `.wcag-expert-frame`
-   `.wcag-expert-highlight-box`
-   `.wcag-expert-is-inspecting`

These define their own CSS variables scoped to the elements since they can't access the iframe's `:root`.

---

## 8. Highlight Box (No Inline Styles)

**File:** `src/content/overlay/highlight.ts`

Use CSS custom properties for geometry:

```scss
.wcag-expert-highlight-box {
	position: fixed;
	top: var(--wcag-expert-top, 0);
	left: var(--wcag-expert-left, 0);
	width: var(--wcag-expert-width, 0);
	height: var(--wcag-expert-height, 0);
	// ... styling
}
```

JavaScript updates only CSS properties:

```typescript
box.style.setProperty('--wcag-expert-top', `${rect.top}px`);
box.style.setProperty('--wcag-expert-left', `${rect.left}px`);
// etc.
```

---

## 9. Linting Configuration

### ESLint

**File:** `.eslintrc.cjs`

-   Parser: `vue-eslint-parser` with `@typescript-eslint/parser`
-   Extends: `eslint:recommended`, `plugin:vue/vue3-recommended`, `plugin:@typescript-eslint/recommended`
-   Rules: Tabs, single quotes, no unused vars (except `_` prefix)

### Stylelint

**File:** `.stylelintrc.cjs`

```javascript
module.exports = {
	extends: ['stylelint-config-standard-scss'],
	plugins: ['@stylistic/stylelint-plugin'],
	customSyntax: 'postcss-scss',
	rules: {
		'@stylistic/indentation': 'tab',
		'selector-class-pattern': null,
		// ...
	},
};
```

---

## 10. Editor Configuration

**File:** `.editorconfig`

```ini
root = true

[*]
indent_style = tab
indent_size = 4
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true
```

**File:** `.prettierrc`

```json
{
	"useTabs": true,
	"tabWidth": 4,
	"singleQuote": true
}
```
