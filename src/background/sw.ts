import type { ExtensionMessage } from '@/ui/types';

interface TabChannel {
    ui?: chrome.runtime.Port;
    content?: chrome.runtime.Port;
}

// Map of tab ID to channel ports
const channels = new Map<number, TabChannel>();

// Handle extension icon click
chrome.action.onClicked.addListener(async (tab) => {
	if (!tab.id) return;

	const tabId = tab.id;

	try {
		// Inject content script (idempotent)
		await chrome.scripting.executeScript({
			target: { tabId },
			files: ['content/index.js'],
		});

		// Also inject content styles
		await chrome.scripting.insertCSS({
			target: { tabId },
			files: ['content/styles.css'],
		});

		// Send toggle message
		await chrome.tabs.sendMessage(tabId, { type: 'TOGGLE_UI', tabId });
	} catch (error) {
		console.error('[WCAG Expert] Failed to inject content script:', error);
	}
});

// Handle port connections
chrome.runtime.onConnect.addListener((port) => {
	if (port.name !== 'ui' && port.name !== 'content') {
		return;
	}

	let connectedTabId: number | null = null;

	port.onMessage.addListener((message: ExtensionMessage) => {
		// Handle init messages to register ports
		if (message.type === 'UI_INIT' || message.type === 'CONTENT_INIT') {
			connectedTabId = message.tabId;

			if (!channels.has(connectedTabId)) {
				channels.set(connectedTabId, {});
			}

			const channel = channels.get(connectedTabId)!;

			if (message.type === 'UI_INIT') {
				channel.ui = port;
			} else {
				channel.content = port;
			}

			return;
		}

		// Forward messages between UI and content
		if (connectedTabId === null && message.tabId) {
			connectedTabId = message.tabId;
		}

		if (connectedTabId === null) {
			console.warn('[WCAG Expert] No tabId available for message:', message.type);
			return;
		}

		const channel = channels.get(connectedTabId);
		if (!channel) {
			console.warn('[WCAG Expert] No channel for tabId:', connectedTabId);
			return;
		}

		// Route message to the other side
		if (port.name === 'ui' && channel.content) {
			try {
				channel.content.postMessage(message);
			} catch (e) {
				console.error('[WCAG Expert] Failed to forward to content:', e);
			}
		} else if (port.name === 'content' && channel.ui) {
			try {
				channel.ui.postMessage(message);
			} catch (e) {
				console.error('[WCAG Expert] Failed to forward to UI:', e);
			}
		}
	});

	port.onDisconnect.addListener(() => {
		if (connectedTabId === null) return;

		const channel = channels.get(connectedTabId);
		if (!channel) return;

		if (port.name === 'ui') {
			channel.ui = undefined;
		} else if (port.name === 'content') {
			channel.content = undefined;
		}

		// Clean up empty channels
		if (!channel.ui && !channel.content) {
			channels.delete(connectedTabId);
		}
	});
});

