# Chrome Extension Messaging Rules

## Architecture Overview

```
┌─────────────┐     Port      ┌────────────────────┐     Port      ┌─────────────┐
│   UI        │◄─────────────►│   Background SW    │◄─────────────►│   Content   │
│  (iframe)   │               │   (message router) │               │  (page ctx) │
└─────────────┘               └────────────────────┘               └─────────────┘
```

- **Background SW**: Routes messages between UI and Content
- **UI**: Vue app in iframe, sends commands, receives results
- **Content**: Runs in page context, executes scans, manages DOM

---

## Port-Based Communication

### Why Ports?

- Persistent connection (vs one-time `sendMessage`)
- Can receive multiple responses
- Cleaner disconnect handling

### Connecting

**UI (iframe):**

```typescript
const port = chrome.runtime.connect({ name: 'ui' });
port.postMessage({ type: 'UI_INIT', tabId });
port.onMessage.addListener(handleMessage);
```

**Content Script:**

```typescript
const port = chrome.runtime.connect({ name: 'content' });
port.postMessage({ type: 'CONTENT_INIT', tabId });
port.onMessage.addListener(handleMessage);
```

---

## Background Router

**File:** `src/background/sw.ts`

### Port Management

```typescript
interface TabChannel {
	ui?: chrome.runtime.Port;
	content?: chrome.runtime.Port;
}

const channels = new Map<number, TabChannel>();

chrome.runtime.onConnect.addListener((port) => {
	port.onMessage.addListener((message: ExtensionMessage) => {
		if (message.type === 'UI_INIT' || message.type === 'CONTENT_INIT') {
			// Register port for this tab
			const channel = channels.get(message.tabId) ?? {};
			if (port.name === 'ui') channel.ui = port;
			if (port.name === 'content') channel.content = port;
			channels.set(message.tabId, channel);
		} else {
			// Route message to other side
			const channel = channels.get(message.tabId);
			if (port.name === 'ui' && channel?.content) {
				channel.content.postMessage(message);
			} else if (port.name === 'content' && channel?.ui) {
				channel.ui.postMessage(message);
			}
		}
	});

	port.onDisconnect.addListener(() => {
		// Clean up channel
		for (const [tabId, channel] of channels) {
			if (channel.ui === port) channel.ui = undefined;
			if (channel.content === port) channel.content = undefined;
			if (!channel.ui && !channel.content) {
				channels.delete(tabId);
			}
		}
	});
});
```

---

## Message Types

### All Messages Include `tabId`

```typescript
interface BaseMessage {
	type: MessageType;
	tabId: number;
}
```

### Command Messages (UI → Content)

```typescript
// Trigger scan
interface RunScanMessage extends BaseMessage {
	type: 'RUN_SCAN';
}

// Start/stop inspect mode
interface StartInspectMessage extends BaseMessage {
	type: 'START_INSPECT';
}

interface StopInspectMessage extends BaseMessage {
	type: 'STOP_INSPECT';
}

// Select element
interface SelectNodeByIdMessage extends BaseMessage {
	type: 'SELECT_NODE_BY_ID';
	nodeId: string;
}

// Actions
interface ScrollToNodeMessage extends BaseMessage {
	type: 'SCROLL_TO_NODE';
	nodeId: string;
}

interface ExportJsonMessage extends BaseMessage {
	type: 'EXPORT_JSON';
}

interface CloseUiMessage extends BaseMessage {
	type: 'CLOSE_UI';
}

interface ToggleDockMessage extends BaseMessage {
	type: 'TOGGLE_DOCK';
	position: 'right' | 'bottom';
}
```

### Response Messages (Content → UI)

```typescript
// Scan complete
interface ScanResultMessage extends BaseMessage {
	type: 'SCAN_RESULT';
	result: ScanResult;
}

// Element selected
interface SelectionChangedMessage extends BaseMessage {
	type: 'SELECTION_CHANGED';
	node: NodeInfo;
	issues: Issue[];
}

// Page navigation detected
interface PageChangedMessage extends BaseMessage {
	type: 'PAGE_CHANGED';
}

// Export result
interface ExportJsonResultMessage extends BaseMessage {
	type: 'EXPORT_JSON_RESULT';
	json: string;
}

// Error
interface ErrorMessage extends BaseMessage {
	type: 'ERROR';
	message: string;
}
```

---

## Message Handling Patterns

### Switch Statement

```typescript
function handleMessage(message: ExtensionMessage): void {
	switch (message.type) {
		case 'SCAN_RESULT':
			if ('result' in message) {
				store.setScanResult(message.result);
			}
			break;

		case 'SELECTION_CHANGED':
			if ('node' in message && 'issues' in message) {
				store.setSelection(message.node, message.issues);
			}
			break;

		case 'ERROR':
			if ('message' in message) {
				console.warn('[WCAG Expert]', message.message);
			}
			break;
	}
}
```

### Type Narrowing

```typescript
// Use 'in' operator for type narrowing
if ('result' in message) {
	// TypeScript knows message has result property
	const result = message.result;
}
```

---

## Initial Setup Flow

### 1. Extension Icon Click

```typescript
// background/sw.ts
chrome.action.onClicked.addListener(async (tab) => {
	if (!tab.id) return;

	// Inject content script
	await chrome.scripting.executeScript({
		target: { tabId: tab.id },
		files: ['content/index.js'],
	});

	// Inject styles
	await chrome.scripting.insertCSS({
		target: { tabId: tab.id },
		files: ['content/styles.css'],
	});

	// Notify content script
	chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_UI', tabId: tab.id });
});
```

### 2. Content Script Receives Toggle

```typescript
// content/index.ts
chrome.runtime.onMessage.addListener((message) => {
	if (message.type === 'TOGGLE_UI') {
		if (!mounted) {
			setup(message.tabId);
		} else {
			teardown();
		}
	}
});
```

### 3. Content Connects to Background

```typescript
function setup(tabId: number): void {
	port = chrome.runtime.connect({ name: 'content' });
	port.postMessage({ type: 'CONTENT_INIT', tabId });
	port.onMessage.addListener(handleMessage);

	// Mount UI overlay
	overlay = mountUiOverlay(tabId, dockPosition);
}
```

### 4. UI Connects and Requests Scan

```typescript
// ui/App.vue
onMounted(() => {
	const tabId = getTabIdFromUrl();

	port = chrome.runtime.connect({ name: 'ui' });
	port.postMessage({ type: 'UI_INIT', tabId });
	port.onMessage.addListener(handleMessage);

	// Trigger initial scan
	port.postMessage({ type: 'RUN_SCAN', tabId });
});
```

---

## Error Handling

### Send Error Messages

```typescript
function sendError(message: string): void {
	if (!port || !currentTabId) return;
	port.postMessage({
		type: 'ERROR',
		tabId: currentTabId,
		message,
	});
}

// Usage
try {
	const results = await runAxeScan();
	// ...
} catch (error) {
	sendError(`Scan failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
}
```

### Handle Disconnects

```typescript
port.onDisconnect.addListener(() => {
	// Clean up resources
	highlighter?.clear();
	inspectMode?.stop();

	// Reset state
	port = null;
});
```

---

## Best Practices

### DO

- Always include `tabId` in messages
- Use typed message interfaces
- Handle all message types in switch
- Clean up on disconnect
- Validate message payloads before use

### DON'T

- Use `sendMessage` for bidirectional communication
- Store ports without cleanup logic
- Assume messages arrive in order
- Forget to handle disconnect events
- Use untyped message objects

