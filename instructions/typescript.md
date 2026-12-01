# TypeScript Rules

## Strict Mode

Always use strict TypeScript configuration:

```json
{
	"compilerOptions": {
		"strict": true,
		"noImplicitAny": true,
		"strictNullChecks": true,
		"noUnusedLocals": true,
		"noUnusedParameters": true
	}
}
```

---

## Type Definitions

### Shared Types Location

**File:** `src/ui/types.ts`

All shared types for the extension:

```typescript
// WCAG types
export type WcagLevel = 'A' | 'AA' | 'AAA';
export type WcagTag =
	| 'wcag2a'
	| 'wcag2aa'
	| 'wcag2aaa'
	| 'wcag21a'
	| 'wcag21aa'
	| 'wcag21aaa'
	| 'wcag22a'
	| 'wcag22aa'
	| 'wcag22aaa';

// Issue types
export type IssueCategory =
	| 'Labels'
	| 'Images'
	| 'ARIA'
	| 'Landmarks'
	| 'Other';
export type IssueImpact =
	| 'critical'
	| 'serious'
	| 'moderate'
	| 'minor'
	| 'unknown';

// Domain types
export interface Issue {
	issueId: string;
	ruleId: string;
	category: IssueCategory;
	impact: IssueImpact;
	summary: string;
	description: string;
	helpUrl: string;
	wcag: WcagTag[];
	targets: string[];
	nodeId: string;
	whatToDo: string[];
}

export interface NodeInfo {
	nodeId: string;
	tagName: string;
	id: string;
	classList: string[];
	primarySelector: string;
	snippet: string;
}

export interface NodeIssues {
	node: NodeInfo;
	issues: Issue[];
}

export interface ScanResult {
	url: string;
	title: string;
	timestamp: number;
	standard: string;
	levels: WcagLevel[];
	nodes: Record<string, NodeIssues>;
}
```

---

## Message Types

### Typed Message Union

```typescript
export type MessageType =
	| 'TOGGLE_UI'
	| 'UI_INIT'
	| 'CONTENT_INIT'
	| 'RUN_SCAN'
	| 'SCAN_RESULT'
	| 'START_INSPECT'
	| 'STOP_INSPECT'
	| 'SELECT_NODE_BY_ID'
	| 'SELECTION_CHANGED'
	| 'CLEAR_SELECTION'
	| 'SCROLL_TO_NODE'
	| 'INSPECT_NODE'
	| 'EXPORT_JSON'
	| 'EXPORT_JSON_RESULT'
	| 'CLOSE_UI'
	| 'TOGGLE_DOCK'
	| 'PAGE_CHANGED'
	| 'ERROR';

// Base message interface
interface BaseMessage {
	type: MessageType;
	tabId: number;
}

// Specific message interfaces
export interface ScanResultMessage extends BaseMessage {
	type: 'SCAN_RESULT';
	result: ScanResult;
}

export interface SelectionChangedMessage extends BaseMessage {
	type: 'SELECTION_CHANGED';
	node: NodeInfo;
	issues: Issue[];
}

// Union type for all messages
export type ExtensionMessage =
	| ToggleUiMessage
	| ScanResultMessage
	| SelectionChangedMessage
	// ... etc
	| ErrorMessage;
```

### Type Guards

```typescript
function isScanResultMessage(msg: ExtensionMessage): msg is ScanResultMessage {
	return msg.type === 'SCAN_RESULT' && 'result' in msg;
}

// Usage
if (isScanResultMessage(message)) {
	// message.result is typed as ScanResult
	store.setScanResult(message.result);
}
```

---

## Function Patterns

### Return Types

Always specify return types:

```typescript
// ✅ Good
function calculateTotal(items: Item[]): number {
	return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ Bad - implicit return type
function calculateTotal(items: Item[]) {
	return items.reduce((sum, item) => sum + item.price, 0);
}
```

### Void vs Undefined

```typescript
// Use void for functions that don't return anything meaningful
function logMessage(msg: string): void {
	console.log(msg);
}

// Use undefined for values that might not exist
function findNode(id: string): NodeInfo | undefined {
	return nodes.get(id);
}
```

---

## Avoiding `any`

### Use `unknown` Instead

```typescript
// ❌ Bad
function processData(data: any): void {
	console.log(data.name);
}

// ✅ Good
function processData(data: unknown): void {
	if (isValidData(data)) {
		console.log(data.name);
	}
}

function isValidData(data: unknown): data is { name: string } {
	return typeof data === 'object' && data !== null && 'name' in data;
}
```

### Type Assertions (Sparingly)

```typescript
// Only when you know more than TypeScript
const element = document.querySelector('#app') as HTMLElement;

// Prefer type guards when possible
const element = document.querySelector('#app');
if (element instanceof HTMLElement) {
	element.focus();
}
```

---

## Null Safety

### Optional Chaining

```typescript
// Access nested properties safely
const nodeId = store.state.selectedNode?.nodeId;

// With nullish coalescing
const id = store.state.selectedNode?.nodeId ?? 'default';
```

### Non-Null Assertion (Avoid)

```typescript
// ❌ Avoid when possible
const nodeId = store.state.selectedNode!.nodeId;

// ✅ Better - handle the null case
if (store.state.selectedNode) {
	const nodeId = store.state.selectedNode.nodeId;
}
```

---

## Records and Maps

### Record Type

```typescript
// For known key types
const nodeIssues: Record<string, NodeIssues> = {};

// Access
const issues = nodeIssues[nodeId];
```

### Map for Runtime Keys

```typescript
// For dynamic key management with better methods
const portMap = new Map<
	number,
	{ ui?: chrome.runtime.Port; content?: chrome.runtime.Port }
>();

// Methods
portMap.set(tabId, { ui: port });
portMap.get(tabId);
portMap.delete(tabId);
portMap.has(tabId);
```

---

## Enums vs Union Types

### Prefer Union Types

```typescript
// ✅ Preferred - union types
type DockPosition = 'right' | 'bottom';
type IssueImpact = 'critical' | 'serious' | 'moderate' | 'minor' | 'unknown';

// ❌ Avoid - enums (they generate runtime code)
enum DockPosition {
	Right = 'right',
	Bottom = 'bottom',
}
```

### Const Objects for Complex Cases

```typescript
const IMPACT_ORDER = {
	critical: 0,
	serious: 1,
	moderate: 2,
	minor: 3,
	unknown: 4,
} as const;

type IssueImpact = keyof typeof IMPACT_ORDER;
```

---

## Unused Variables

### Prefix with Underscore

```typescript
// ESLint allows unused vars prefixed with _
function handleMessage(message: ExtensionMessage): void {
	const { type, tabId: _tabId } = message;
	// _tabId is intentionally unused
}

// For unused parameters
port.onMessage.addListener((_message) => {
	// Handle disconnect only
});
```

---

## Generics

### Function Generics

```typescript
function getFirst<T>(items: T[]): T | undefined {
	return items[0];
}

// Usage
const firstIssue = getFirst(issues); // type: Issue | undefined
```

### Generic Constraints

```typescript
interface HasId {
	id: string;
}

function findById<T extends HasId>(items: T[], id: string): T | undefined {
	return items.find((item) => item.id === id);
}
```

---

## Chrome API Types

### Install Types

```bash
yarn add -D @types/chrome
```

### tsconfig.json

```json
{
	"compilerOptions": {
		"types": ["chrome"]
	}
}
```

### Usage

```typescript
// Types are globally available
function handlePort(port: chrome.runtime.Port): void {
	port.onMessage.addListener((message: ExtensionMessage) => {
		// ...
	});
}
```
