import type {
	ExtensionMessage,
	Issue,
	NodeInfo,
	NodeIssues,
	ScanResult,
	ScanProgress,
	ToggleUiMessage,
} from '@/ui/types';
import './styles.scss';
import { ensureNodeId, getByNodeId } from './overlay/attrs';
import { createHighlighter, type Highlighter } from './overlay/highlight';
import { createInspectMode, type InspectMode } from './overlay/inspectMode';
import { mountUiOverlay, type UiOverlay } from './overlay/mountUi';
import { runAxeScanProgressive } from './scan/axeRunner';
import { normalizeScanResults, normalizeQuickResults, recalculateDomOrder } from './scan/normalize';
import { runQuickChecks } from './scan';
import { observePageChanges, type PageObserver } from './scan/observeChanges';

// Content script state
let mounted = false;
let autoScan = true;
let overlay: UiOverlay | null = null;
let highlighter: Highlighter | null = null;
let inspectMode: InspectMode | null = null;
let pageObserver: PageObserver | null = null;
let lastScan: ScanResult | null = null;
let nodeIssues: Record<string, NodeIssues> = {};
let _selectedNodeId: string | null = null;
let port: chrome.runtime.Port | null = null;
let currentTabId: number | null = null;

// Listen for toggle message from background
chrome.runtime.onMessage.addListener((message: ToggleUiMessage) => {
	if (message.type === 'TOGGLE_UI' && message.tabId) {
		if (!mounted) {
			setup(message.tabId);
		} else {
			teardown();
		}
	}
});

function setup(tabId: number): void {
	if (mounted) return;

	mounted = true;
	currentTabId = tabId;

	// Connect to background
	connectToBackground(tabId);

	// Create UI overlay (always docked to right)
	overlay = mountUiOverlay(tabId, 'right');

	// Create highlighter
	highlighter = createHighlighter();

	// Create inspect mode
	inspectMode = createInspectMode();

	// Start page change observer - auto-rescan on route change if enabled
	pageObserver = observePageChanges((url) => {
		sendMessage({ type: 'PAGE_CHANGED', tabId, url });
		// Auto-rescan after a short delay to let the new page content render
		if (autoScan) {
			setTimeout(() => {
				if (mounted && currentTabId) {
					handleRunScan(currentTabId);
				}
			}, 500);
		}
	});
}

function connectToBackground(tabId: number): void {
	try {
		port = chrome.runtime.connect({ name: 'content' });
		port.postMessage({ type: 'CONTENT_INIT', tabId });
		port.onMessage.addListener(onPortMessage);
		port.onDisconnect.addListener(onPortDisconnect);
	} catch (error) {
		console.error('[WCAG Expert] Failed to connect to background:', error);
		port = null;
	}
}

function onPortDisconnect(): void {
	const lastError = chrome.runtime.lastError;
	if (lastError) {
		console.warn('[WCAG Expert] Port disconnected:', lastError.message);
	}
	port = null;

	// Try to reconnect after a short delay
	if (mounted && currentTabId !== null) {
		const tabId = currentTabId;
		setTimeout(() => {
			if (mounted && !port) {
				console.log('[WCAG Expert] Attempting to reconnect...');
				connectToBackground(tabId);
			}
		}, 1000);
	}
}

function teardown(): void {
	if (!mounted) return;

	mounted = false;

	// Unmount UI
	overlay?.unmount();
	overlay = null;

	// Clear highlight
	highlighter?.destroy();
	highlighter = null;

	// Stop inspect mode
	inspectMode?.stop();
	inspectMode = null;

	// Stop page observer
	pageObserver?.disconnect();
	pageObserver = null;

	// Clear state
	lastScan = null;
	nodeIssues = {};
	_selectedNodeId = null;

	// Disconnect port
	port?.disconnect();
	port = null;
}

function sendMessage(message: ExtensionMessage): void {
	if (port) {
		try {
			port.postMessage(message);
		} catch (e) {
			console.error('[WCAG Expert] Failed to send message:', e);
		}
	}
}

function onPortMessage(message: ExtensionMessage): void {
	if (!currentTabId) return;
	const tabId = currentTabId;

	switch (message.type) {
		case 'RUN_SCAN':
			handleRunScan(tabId);
			break;

		case 'START_INSPECT':
			handleStartInspect(tabId);
			break;

		case 'STOP_INSPECT':
			handleStopInspect();
			break;

		case 'SELECT_NODE_BY_ID':
			if ('nodeId' in message) {
				handleSelectNode(tabId, message.nodeId);
			}
			break;

		case 'CLEAR_SELECTION':
			handleClearSelection();
			break;

		case 'SCROLL_TO_NODE':
			if ('nodeId' in message) {
				handleScrollToNode(message.nodeId);
			}
			break;

		case 'EXPORT_JSON':
			handleExportJson(tabId);
			break;

		case 'CLOSE_UI':
			teardown();
			break;

		case 'SET_AUTO_SCAN':
			if ('enabled' in message) {
				autoScan = message.enabled;
			}
			break;
	}
}

async function handleRunScan(tabId: number): Promise<void> {
	try {
		console.time('[WCAG Expert] Total scan time');

		// Phase 0: Run instant native checks (~10-50ms)
		const quickResults = runQuickChecks();
		const hasQuickResults = quickResults.length > 0;

		if (hasQuickResults) {
			const quickScan = normalizeQuickResults(quickResults, ensureNodeId);
			lastScan = quickScan;
			nodeIssues = quickScan.nodes;

			const progress: ScanProgress = {
				phase: 'quick',
				label: 'Quick checks',
				currentPhase: 1,
				totalPhases: 3, // quick + wcag + contrast
			};

			sendMessage({
				type: 'SCAN_RESULT',
				tabId,
				result: quickScan,
				progress,
			});
		}

		// Run axe phases (wcag rules + color contrast)
		await runAxeScanProgressive((phaseProgress) => {
			if (phaseProgress.results) {
				const scan = normalizeScanResults(phaseProgress.results, ensureNodeId);

				// Merge with quick check results (always merge, never replace)
				if (lastScan) {
					// Keep existing nodes and add new ones
					for (const [nodeId, nodeData] of Object.entries(scan.nodes)) {
						if (lastScan.nodes[nodeId]) {
							// Merge issues, avoiding duplicates by ruleId
							const existingIds = new Set(lastScan.nodes[nodeId].issues.map(i => i.ruleId));
							const newIssues = nodeData.issues.filter(i => !existingIds.has(i.ruleId));
							lastScan.nodes[nodeId].issues.push(...newIssues);
						} else {
							lastScan.nodes[nodeId] = nodeData;
						}
					}
					// Recalculate DOM order after merging
					recalculateDomOrder(lastScan.nodes, getByNodeId);
				} else {
					lastScan = scan;
				}

				nodeIssues = lastScan.nodes;

				// Only add +1 offset if quick checks found violations
				const phaseOffset = hasQuickResults ? 1 : 0;
				const progress: ScanProgress = {
					phase: phaseProgress.phase,
					label: phaseProgress.label,
					currentPhase: phaseProgress.currentPhase + phaseOffset,
					totalPhases: phaseProgress.totalPhases + phaseOffset,
				};

				sendMessage({
					type: 'SCAN_RESULT',
					tabId,
					result: lastScan,
					progress,
				});
			}
		});

		console.timeEnd('[WCAG Expert] Total scan time');
	} catch (error) {
		sendMessage({
			type: 'ERROR',
			tabId,
			message: error instanceof Error ? error.message : 'Scan failed',
		});
	}
}

function handleStartInspect(tabId: number): void {
	if (!inspectMode) return;

	inspectMode.start((el) => {
		const nodeId = ensureNodeId(el);
		handleSelectNode(tabId, nodeId);
	});
}

function handleStopInspect(): void {
	inspectMode?.stop();
}

function handleSelectNode(tabId: number, nodeId: string): void {
	const el = getByNodeId(nodeId);

	if (!el) {
		highlighter?.clear();
		sendMessage({
			type: 'ERROR',
			tabId,
			message: 'Element no longer exists',
		});
		return;
	}

	_selectedNodeId = nodeId;
	highlighter?.highlight(el);

	// Auto-scroll to the selected element (or its visible parent for zero-size elements)
	const rect = el.getBoundingClientRect();
	let scrollTarget: Element = el;

	// If element has no dimensions, find a visible parent to scroll to
	if (rect.width === 0 && rect.height === 0) {
		let parent = el.parentElement;
		while (parent && parent !== document.body) {
			const parentRect = parent.getBoundingClientRect();
			if (parentRect.width > 0 && parentRect.height > 0) {
				scrollTarget = parent;
				break;
			}
			parent = parent.parentElement;
		}
	}

	scrollTarget.scrollIntoView({
		behavior: 'smooth',
		block: 'center',
		inline: 'center',
	});

	// Automatically log element to console for DevTools inspection
	console.log(
		'%c[WCAG Expert] Selected element:',
		'color: #0078d4; font-weight: bold; font-size: 14px;',
		el
	);
	console.log(
		'%c[WCAG Expert] Right-click the element above → "Reveal in Elements panel" to inspect in DevTools',
		'color: #666; font-style: italic;'
	);

	// Get node info and issues
	let nodeInfo: NodeInfo;
	let issues: Issue[] = [];

	if (nodeIssues[nodeId]) {
		nodeInfo = nodeIssues[nodeId].node;
		issues = nodeIssues[nodeId].issues;
	} else {
		// Create node info for elements without issues
		nodeInfo = {
			nodeId,
			tagName: el.tagName.toLowerCase(),
			id: el.id || '',
			classList: Array.from(el.classList),
			primarySelector: buildSelector(el),
			snippet: el.outerHTML.substring(0, 200),
			domOrder: 0,
		};
	}

	sendMessage({
		type: 'SELECTION_CHANGED',
		tabId,
		node: nodeInfo,
		issues,
	});
}

function buildSelector(el: Element): string {
	const tag = el.tagName.toLowerCase();
	const id = el.id ? `#${el.id}` : '';
	const classes = el.classList.length > 0
		? '.' + Array.from(el.classList).join('.')
		: '';
	return `${tag}${id}${classes}`;
}

function handleClearSelection(): void {
	_selectedNodeId = null;
	highlighter?.clear();
}

function handleScrollToNode(nodeId: string): void {
	const el = getByNodeId(nodeId);
	if (!el) return;

	// For zero-size elements, find a visible parent to scroll to
	const rect = el.getBoundingClientRect();
	let scrollTarget: Element = el;

	if (rect.width === 0 && rect.height === 0) {
		let parent = el.parentElement;
		while (parent && parent !== document.body) {
			const parentRect = parent.getBoundingClientRect();
			if (parentRect.width > 0 && parentRect.height > 0) {
				scrollTarget = parent;
				break;
			}
			parent = parent.parentElement;
		}
	}

	scrollTarget.scrollIntoView({
		behavior: 'smooth',
		block: 'center',
		inline: 'center',
	});
}

function handleExportJson(tabId: number): void {
	const json = lastScan ? JSON.stringify(lastScan, null, 2) : '{}';
	sendMessage({
		type: 'EXPORT_JSON_RESULT',
		tabId,
		json,
	});
}

