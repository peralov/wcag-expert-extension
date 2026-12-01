# Linting Rules

## ESLint Configuration

**File:** `.eslintrc.cjs`

```javascript
module.exports = {
	root: true,
	env: {
		browser: true,
		es2022: true,
		node: true,
	},
	extends: [
		'eslint:recommended',
		'plugin:@typescript-eslint/recommended',
		'plugin:vue/vue3-recommended',
	],
	parser: 'vue-eslint-parser',
	parserOptions: {
		parser: '@typescript-eslint/parser',
		ecmaVersion: 'latest',
		sourceType: 'module',
	},
	plugins: ['@typescript-eslint'],
	rules: {
		// Formatting
		indent: ['error', 'tab'],
		quotes: ['error', 'single'],
		semi: ['error', 'always'],

		// TypeScript
		'@typescript-eslint/no-unused-vars': [
			'error',
			{ argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
		],
		'@typescript-eslint/explicit-function-return-type': 'warn',

		// Vue
		'vue/multi-word-component-names': 'off',
		'vue/html-indent': ['error', 'tab'],
	},
};
```

---

## Stylelint Configuration

**File:** `.stylelintrc.cjs`

```javascript
module.exports = {
	extends: ['stylelint-config-standard-scss'],
	plugins: ['@stylistic/stylelint-plugin'],
	customSyntax: 'postcss-scss',
	rules: {
		// Indentation - use tabs
		'@stylistic/indentation': 'tab',

		// Allow any class naming pattern (for BEM)
		'selector-class-pattern': null,

		// Allow any SCSS variable naming
		'scss/dollar-variable-pattern': null,

		// Disable problematic rules
		'no-descending-specificity': null,
		'font-family-name-quotes': null,
	},
};
```

---

## Package Scripts

**File:** `package.json`

```json
{
	"scripts": {
		"dev": "vite build --watch",
		"build": "vite build",
		"lint": "eslint --ext .ts,.vue src/",
		"lint:fix": "eslint --ext .ts,.vue src/ --fix",
		"stylelint": "stylelint 'src/**/*.scss'",
		"stylelint:fix": "stylelint 'src/**/*.scss' --fix",
		"check": "yarn lint && yarn stylelint"
	}
}
```

---

## Editor Configuration

### EditorConfig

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

[*.md]
trim_trailing_whitespace = false
```

### Prettier (Optional)

**File:** `.prettierrc`

```json
{
	"useTabs": true,
	"tabWidth": 4,
	"singleQuote": true,
	"trailingComma": "es5",
	"printWidth": 100
}
```

---

## Required Dependencies

```json
{
	"devDependencies": {
		"eslint": "^8.57.1",
		"@typescript-eslint/eslint-plugin": "^8.19.0",
		"@typescript-eslint/parser": "^8.19.0",
		"eslint-plugin-vue": "^9.32.0",
		"vue-eslint-parser": "^9.4.3",

		"stylelint": "^16.12.0",
		"stylelint-config-standard-scss": "^14.0.0",
		"@stylistic/stylelint-plugin": "^3.1.1",
		"postcss": "^8.5.3",
		"postcss-scss": "^4.0.9"
	}
}
```

---

## Common Lint Errors & Fixes

### ESLint

#### Unused Variables

```typescript
// ❌ Error: 'value' is defined but never used
const value = compute();

// ✅ Fix: Prefix with underscore
const _value = compute();

// Or use it
console.log(value);
```

#### Missing Return Type

```typescript
// ⚠️ Warning: Missing return type
function calculate(x: number) {
	return x * 2;
}

// ✅ Fix: Add return type
function calculate(x: number): number {
	return x * 2;
}
```

#### Vue Multi-Word Component Names

```typescript
// ⚠️ Warning with default rules (we disable this)
// Component name "App" should be multi-word

// Rule is disabled in our config:
'vue/multi-word-component-names': 'off'
```

### Stylelint

#### Indentation

```scss
// ❌ Error: Expected indentation of 1 tab
.wcag-expert-button {
  padding: 8px; // spaces
}

// ✅ Fix: Use tabs
.wcag-expert-button {
	padding: 8px; // tab
}
```

#### Color Format

```scss
// ⚠️ Warning: Expected modern color function
background: rgba(0, 0, 0, 0.5);

// ✅ Fix: Use modern syntax
background: rgb(0 0 0 / 50%);
```

#### Selector Pattern

```scss
// Default pattern expects kebab-case only
// Our config disables this: 'selector-class-pattern': null

// These are all valid with our config:
.wcag-expert-button {
}
.wcag-expert-button--primary {
}
.wcag-expert-button__icon {
}
```

---

## Pre-Commit Checks

Run before committing:

```bash
# Run all linters
yarn check

# Or individually
yarn lint
yarn stylelint

# Auto-fix issues
yarn lint:fix
yarn stylelint:fix
```

---

## VS Code Integration

### Recommended Extensions

```json
{
	"recommendations": [
		"dbaeumer.vscode-eslint",
		"stylelint.vscode-stylelint",
		"Vue.volar",
		"EditorConfig.EditorConfig"
	]
}
```

### Workspace Settings

**File:** `.vscode/settings.json`

```json
{
	"editor.formatOnSave": false,
	"editor.codeActionsOnSave": {
		"source.fixAll.eslint": true,
		"source.fixAll.stylelint": true
	},
	"eslint.validate": ["javascript", "typescript", "vue"],
	"stylelint.validate": ["css", "scss"]
}
```

---

## Ignoring Files

### ESLint Ignore

**File:** `.eslintignore`

```
dist/
node_modules/
*.config.js
*.config.ts
```

### Stylelint Ignore

**File:** `.stylelintignore`

```
dist/
node_modules/
```

