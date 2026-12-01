# Vue Component Rules

## Component Structure

### File Organization

```
src/ui/
  App.vue              # Main orchestrator - handles state and messaging
  components/          # Presentational components
    ComponentName.vue
  state/
    store.ts           # Reactive state store
  types.ts             # Shared TypeScript types
```

### Component Template

```vue
<script setup lang="ts">
import type { SomeType } from '../types';

// Props with TypeScript interface
defineProps<{
	propName: PropType;
	optionalProp?: string;
}>();

// Emits with typed payload
const emit = defineEmits<{
	eventName: [];
	eventWithPayload: [id: string];
}>();

// Local functions
function handleClick(): void {
	emit('eventName');
}
</script>

<template>
	<div class="wcag-expert-component">
		<!-- Template content -->
	</div>
</template>
```

---

## Naming Conventions

### Components

-   PascalCase for component files: `WcagExpertHeader.vue`, `AffectedElements.vue`
-   Prefix with feature name for related components
-   Single responsibility - each component does one thing

### Props & Emits

-   Props: camelCase in script, kebab-case in template
-   Emits: camelCase event names
-   Use typed `defineProps<T>()` and `defineEmits<T>()`

```vue
<script setup lang="ts">
defineProps<{
	isActive: boolean;
	nodeId: string;
}>();
</script>

<!-- In parent template -->
<ChildComponent :is-active="true" :node-id="id" />
```

---

## Component Categories

### 1. Container Components (Smart)

Handle logic, state, and messaging. Example: `App.vue`

```vue
<script setup lang="ts">
import { useStore } from './state/store';

const store = useStore();

function sendMessage(message: ExtensionMessage): void {
	// Handle messaging logic
}
</script>
```

### 2. Presentational Components (Dumb)

Receive props, emit events, display UI. Example: `ScanSummary.vue`

```vue
<script setup lang="ts">
defineProps<{
	totalIssues: number;
	affectedNodes: number;
}>();
</script>

<template>
	<h2 class="wcag-expert-section__title">Summary</h2>
	<p class="wcag-expert-summary">
		<strong>{{ totalIssues }}</strong> issues on
		<strong>{{ affectedNodes }}</strong> elements
	</p>
</template>
```

**Note:** Section wrappers (`<section class="wcag-expert-section">`) belong in the parent component (App.vue), not in the child. This keeps layout structure in one place and makes components more reusable.

---

## Best Practices

### DO

-   Use Composition API with `<script setup>`
-   Type all props and emits
-   Keep components focused and small
-   Extract reusable logic to composables
-   Use semantic HTML elements

### DON'T

-   Use Options API
-   Use `any` type
-   Put styling in `<style>` blocks (use external SCSS)
-   Create deeply nested component hierarchies
-   Mix business logic with presentation

---

## Props Patterns

### Required vs Optional

```typescript
defineProps<{
	// Required
	nodeId: string;
	issues: Issue[];

	// Optional with default via withDefaults
	isExpanded?: boolean;
}>();

// With defaults
const props = withDefaults(
	defineProps<{
		isExpanded?: boolean;
	}>(),
	{
		isExpanded: false,
	}
);
```

### Complex Types

```typescript
import type { NodeInfo, Issue } from '../types';

defineProps<{
	node: NodeInfo;
	issues: Issue[];
	selectedNodeId: string | null;
}>();
```

---

## Event Patterns

### Simple Events

```typescript
const emit = defineEmits<{
	close: [];
	scan: [];
}>();

// Usage
emit('close');
```

### Events with Payload

```typescript
const emit = defineEmits<{
	selectNode: [nodeId: string];
	updatePosition: [x: number, y: number];
}>();

// Usage
emit('selectNode', node.nodeId);
```

---

## Template Patterns

### Conditional Rendering

```vue
<template>
	<!-- v-if for conditional blocks -->
	<section v-if="hasData" class="wcag-expert-section">...</section>

	<!-- v-show for frequent toggles -->
	<div v-show="isVisible" class="wcag-expert-tooltip">...</div>
</template>
```

### List Rendering

```vue
<template>
	<ul class="wcag-expert-list">
		<li
			v-for="item in items"
			:key="item.id"
			:class="[
				'wcag-expert-list__item',
				{ 'wcag-expert-list__item--active': isActive(item) },
			]"
			@click="emit('select', item.id)"
		>
			{{ item.label }}
		</li>
	</ul>
</template>
```

### Dynamic Classes

```vue
<template>
	<div
		:class="[
			'wcag-expert-node',
			`wcag-expert-node--${impact}`,
			{ 'wcag-expert-node--selected': isSelected },
		]"
	>
		...
	</div>
</template>
```
