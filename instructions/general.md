# WCAG Expert – Implementation Instructions

## 1. Goal

Build a Chrome extension called **WCAG Expert** using **Vue 3**, **TypeScript (strict, fully typed)**, **Vite**, and **Manifest V3**.

The extension provides an **on-demand** WCAG 2.2 (A/AA/AAA) accessibility inspector:

- Injects a **docked in-page panel** (right side, toggleable to bottom).
- Uses **axe-core** to run automated accessibility checks (WCAG 2.0/2.1/2.2 A/AA/AAA, contrast excluded for MVP).
- Allows a **DevTools-like "Inspect Mode"**: user clicks an element on the page to select it.
- When a node is selected, the panel shows:
  - Basic info about the element.
  - **All issues** associated with that element.
  - Short "what to do" bullets (guidance) per issue.
- Highlights only the **currently selected node** on the page (minimal overlay).
- Detects **SPA page changes** and prompts to rescan (no auto-rescan).
- Provides **JSON export** of the current scan result.
- All behavior is **local-only** (no remote APIs or telemetry).
- **No inline styles**: all styling must be done via **Sass (.scss)** with CSS custom properties.

---

## 2. Tech & Quality Requirements

- **Language:** TypeScript, strict typing, latest stable ECMAScript standard (ESNext / ES2022).
- **Framework:** Vue 3 (Composition API) for UI.
- **Bundler:** Vite (latest stable).
- **Extension:** Chrome Extension **Manifest V3**.
- **A11y engine:** `axe-core` (bundled, no network).
- **Styling:**
  - Use **Sass (.scss)** with **CSS custom properties** (variables).
  - All tokens defined as CSS variables with `--sr-` prefix in `:root`.
  - **No inline styles** on elements (i.e., no `el.style.foo = ...` and no `style="..."` in templates).
  - For dynamic geometry (e.g., highlight box position), use **CSS custom properties** that JS updates via `element.style.setProperty('--wcag-expert-top', value)`.
  - BEM-like naming: `.wcag-expert-app`, `.wcag-expert-dock`, `.wcag-expert-dock__header`, `.wcag-expert-section--selected`, etc.
- **Linting:**
  - ESLint with Vue + TypeScript support.
  - Stylelint for SCSS with `@stylistic/stylelint-plugin` for indentation.
  - Yarn 4 (modern).
  - Scripts: `lint`, `lint:fix`, `stylelint`, `stylelint:fix`, `check` (run all).
- **No UI libraries:** No Tailwind, Vuetify, Bootstrap, etc. Use **semantic HTML + minimal SCSS** only.
- **Editor config:** `.editorconfig` and `.prettierrc` for consistent formatting (tabs, 4 spaces width).

---

## 3. High-Level Architecture

### 3.1 Components

1. **Background Service Worker (MV3)**

   - Handles toolbar icon clicks.
   - Injects the content script into the active tab.
   - Forwards messages between:
     - The UI iframe (extension origin).
     - The content script (page context).

2. **Content Script**

   - Injects a **root container** and an **iframe** into the page to host the Vue UI.
   - Runs **axe-core** in the page context for WCAG 2.0/2.1/2.2 A/AA/AAA rules.
   - Excludes WCAG Expert's own UI elements from scans (`#wcag-expert-root`, `#wcag-expert-frame`, `.wcag-expert-highlight-box`).
   - Normalizes scan results into a typed `ScanResult` structure grouped by node.
   - Maintains a mapping of:
     - Node ID (`data-wcag-expert-node-id`) → node metadata + issues.
   - Implements:
     - **Inspect Mode** (DevTools-like click-to-select).
     - **Highlight overlay** for selected element (single box).
     - **SPA change detection** (history API + MutationObserver).
   - Communicates with the UI via background ports with typed message payloads.

3. **UI Iframe (Vue 3 app)**

   - Rendered as a docked panel inside the injected iframe.
   - Component-based architecture with separate Vue components for each section.
   - Layout:
     - Header: title and controls (Scan, Inspect, Dock toggle, Export JSON, Close).
     - "Page changed" prompt when SPA changes are detected.
     - Summary section (issues count, affected elements count).
     - Affected elements list (clickable, sorted by impact severity).
     - Selected element section (tag, id, classes, snippet, scroll/inspect actions).
     - Issues for selected element.
     - Last JSON export preview.
   - Uses a small internal state store (Composition API) for reactive state.
   - VS Code Dark Modern theme styling.

4. **Knowledge Layer**

   - A small mapping from `ruleId` → category + "what to do" bullets.
   - Typesafe API to fetch guidance for a given rule.

5. **Types**
   - Shared TypeScript types for:
     - Issues, WCAG tags, NodeInfo, ScanResult.
     - Message payloads between background, content, and UI.

---

## 4. Project Structure

```txt
wcag-expert/
  package.json
  tsconfig.json
  vite.config.ts
  .eslintrc.cjs
  .stylelintrc.cjs
  .editorconfig
  .prettierrc
  .gitignore
  README.md

  instructions/
    general.md
    detailed.md
    vue-components.md
    styling.md
    typescript.md
    messaging.md
    linting.md

  public/
    manifest.json
    icons/ (optional)

  src/
    shims-vue.d.ts

    background/
      sw.ts

    content/
      index.ts
      styles.scss
      overlay/
        mountUi.ts
        highlight.ts
        inspectMode.ts
        attrs.ts
      scan/
        index.ts           # Entry point, exports runQuickChecks
        axeRunner.ts       # axe-core integration
        normalize.ts       # Result normalization
        observeChanges.ts  # SPA detection
        types.ts           # RuleViolation types
        utils/
          index.ts         # Shared utilities (getSelector, etc.)
        rules/             # Native accessibility rules
          index.ts         # Runs all rules
          aria/            # ARIA attribute validation
          buttons/         # Button accessibility
          document/        # Document-level checks
          forms/           # Form labels
          frames/          # iframe titles
          headings/        # Heading structure
          ids/             # ID uniqueness
          images/          # Image alt text
          keyboard/        # Keyboard accessibility
          links/           # Link text
          media/           # Audio/video
          tables/          # Table structure

    ui/
      index.html
      main.ts
      App.vue
      components/
        WcagExpertHeader.vue
        PageChangedBanner.vue
        ScanSummary.vue
        AffectedElements.vue
        SelectedElement.vue
        IssuesList.vue
        EmptyState.vue
        ExportPreview.vue
      state/
        store.ts
      types.ts
      styles/
        main.scss
        _variables.scss
        _base.scss
        _layout.scss
        _components.scss
        _states.scss

    knowledge/
      guidance.ts
```

---

## 5. CSS Custom Properties

All design tokens are defined as CSS custom properties in `_variables.scss`:

```scss
:root {
	// Colors
	--sr-color-bg: #1f1f1f;
	--sr-color-accent: #0078d4;
	--sr-color-text: #ccc;

	// Typography
	--sr-font-family: -apple-system, blinkmacsystemfont, 'Segoe UI', ...;
	--sr-font-size-base: 13px;

	// Spacing
	--sr-spacing-sm: 8px;
	--sr-spacing-md: 12px;

	// etc.
}
```

Use with `var(--sr-*)` throughout all SCSS files. No SCSS `$variables` except for z-index values that can't be CSS variables.

---

## 6. Functional Acceptance Criteria

- Extension builds via `yarn build`
- Loading `dist/` as an unpacked extension in Chrome shows a toolbar icon
- Clicking the icon injects the docked iframe panel
- On first open, panel auto-runs a scan via axe-core
- Affected elements list shows all elements with issues, sorted by severity
- Clicking an element in the list or using Inspect mode selects it
- Selected element shows info + all issues in panel with highlight on page
- SPA navigation triggers a "Page changed – Rescan" banner
- Export JSON produces valid JSON representing `ScanResult`
- No network calls are made
- WCAG Expert's own UI elements are excluded from scan results
