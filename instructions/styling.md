# Styling Rules

## CSS Custom Properties

### Token Definition

All design tokens are defined as CSS custom properties in `_variables.scss`:

```scss
:root {
	// Prefix all variables with --wcag-expert-

	// Colors
	--sr-color-bg: #1f1f1f;
	--sr-color-bg-secondary: #181818;
	--sr-color-surface: #2d2d2d;
	--sr-color-text: #dedede;
	--sr-color-text-muted: #c3c3c3;
	--sr-color-accent: #0078d4;
	--sr-color-border: #3c3c3c;

	// Impact colors
	--sr-color-impact-critical: #f14c4c;
	--sr-color-impact-serious: #e9826a;
	--sr-color-impact-moderate: #cca700;
	--sr-color-impact-minor: #3794ff;

	// Typography
	--sr-font-family: -apple-system, blinkmacsystemfont, 'Segoe UI', roboto, ...;
	--sr-font-size-base: 13px;
	--sr-font-size-sm: 11px;

	// Spacing
	--sr-spacing-xs: 4px;
	--sr-spacing-sm: 8px;
	--sr-spacing-md: 12px;
	--sr-spacing-lg: 16px;

	// Border radius
	--sr-radius-sm: 3px;
	--sr-radius-md: 4px;

	// Shadows
	--sr-shadow-sm: 0 1px 2px rgb(0 0 0 / 40%);
	--sr-shadow-md: 0 4px 8px rgb(0 0 0 / 50%);

	// Transitions
	--sr-transition-fast: 100ms ease;
	--sr-transition-normal: 200ms ease;

	// Z-index
	--sr-z-overlay: 2147483647;
	--sr-z-highlight: 2147483646;
}
```

### Usage

```scss
.wcag-expert-button {
	background-color: var(--sr-color-surface);
	border-radius: var(--sr-radius-sm);
	transition: background-color var(--sr-transition-fast);

	&:hover {
		background-color: var(--sr-color-surface-light);
	}
}
```

---

## No Inline Styles

### ❌ Never Do This

```typescript
// In TypeScript
element.style.top = '100px';
element.style.backgroundColor = 'red';

// In Vue templates
<div style="padding: 10px; color: red">
```

### ✅ Do This Instead

For static styles, use classes:

```scss
.wcag-expert-element {
	padding: var(--sr-spacing-md);
	color: var(--sr-color-text);
}
```

For dynamic geometry (position, size), use CSS custom properties:

```typescript
// Set CSS custom properties
element.style.setProperty('--wcag-expert-top', `${rect.top}px`);
element.style.setProperty('--wcag-expert-left', `${rect.left}px`);
```

```scss
.wcag-expert-highlight-box {
	position: fixed;
	top: var(--wcag-expert-top, 0);
	left: var(--wcag-expert-left, 0);
	width: var(--wcag-expert-width, 0);
	height: var(--wcag-expert-height, 0);
}
```

---

## BEM Naming Convention

### Block

The standalone component:

```scss
.wcag-expert-button {
}
.wcag-expert-section {
}
.wcag-expert-dock {
}
```

### Element

Part of a block (use `__`):

```scss
.wcag-expert-dock__header {
}
.wcag-expert-dock__content {
}
.wcag-expert-section__title {
}
```

### Modifier

Variation of block/element (use `--`):

```scss
.wcag-expert-button--primary {
}
.wcag-expert-button--small {
}
.wcag-expert-section--selected {
}
.wcag-expert-dock--bottom {
}
```

### Combined Example

```scss
// Block
.wcag-expert-issue {
	border-left: 3px solid var(--sr-color-border);
}

// Element
.wcag-expert-issue__header {
	display: flex;
	gap: var(--sr-spacing-sm);
}

.wcag-expert-issue__summary {
	font-weight: 600;
}

// Modifiers
.wcag-expert-issue--critical {
	border-left-color: var(--sr-color-impact-critical);
}

.wcag-expert-issue--serious {
	border-left-color: var(--sr-color-impact-serious);
}
```

---

## File Structure

```
src/ui/styles/
  main.scss          # Entry point, imports all partials
  _variables.scss    # CSS custom properties in :root
  _base.scss         # Reset, typography, scrollbars
  _layout.scss       # Root container, iframe, highlight box
  _components.scss   # Buttons, sections, lists, issues
  _states.scss       # Scanning, inspecting states
```

### main.scss

```scss
@use 'variables';
@use 'base';
@use 'layout';
@use 'components';
@use 'states';
```

No `@use 'variables' as *` needed in other files since CSS variables are global.

---

## Content Script Styles

**File:** `src/content/styles.scss`

Styles injected into the host page need their own CSS variable definitions:

```scss
// Scoped to WCAG Expert elements since :root is the host page's
.wcag-expert-root {
	--sr-color-accent: #0078d4;
	--sr-color-bg: #1f1f1f;
	--sr-z-overlay: 2147483647;

	position: fixed;
	z-index: var(--sr-z-overlay);
}

// Highlight box is a sibling, needs its own vars
.wcag-expert-highlight-box {
	--sr-color-accent: #0078d4;
	--sr-z-highlight: 2147483646;

	border: 2px solid var(--sr-color-accent);
	z-index: var(--sr-z-highlight);
}
```

---

## Theme: VS Code Dark Modern

The extension uses VS Code Dark Modern theme colors:

| Token                | Value     | Usage                         |
| -------------------- | --------- | ----------------------------- |
| `--sr-color-bg`      | `#1f1f1f` | Main background               |
| `--sr-color-surface` | `#2d2d2d` | Cards, sections               |
| `--sr-color-text`    | `#ccc`    | Primary text                  |
| `--sr-color-accent`  | `#0078d4` | Primary accent (VS Code blue) |
| `--sr-color-border`  | `#3c3c3c` | Borders                       |

---

## Best Practices

### DO

-   Use CSS custom properties for all values
-   Follow BEM naming strictly
-   Keep selectors shallow (max 3 levels)
-   Use `var()` with fallbacks when appropriate
-   Group related properties together

### DON'T

-   Use SCSS variables (`$var`) - use CSS properties instead
-   Use inline styles in JS or templates
-   Use `!important`
-   Create overly specific selectors
-   Use ID selectors for styling

---

## Responsive Patterns

### Dock Positioning

```scss
.wcag-expert-root--right {
	top: 0;
	right: 0;
	width: 360px;
	height: 100vh;
}

.wcag-expert-root--bottom {
	left: 0;
	right: 0;
	bottom: 0;
	height: 40vh;
	min-height: 280px;
}
```

### Scrollable Lists

```scss
.wcag-expert-nodes {
	max-height: 200px;
	overflow-y: auto;
}
```

### Scrollbar Styling

```scss
::-webkit-scrollbar {
	width: 10px;
}

::-webkit-scrollbar-thumb {
	background: rgb(121 121 121 / 40%);

	&:hover {
		background: rgb(121 121 121 / 70%);
	}
}
```
