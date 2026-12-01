<script setup lang="ts">
import { onMounted, computed, ref } from 'vue';
import { useStore } from './state/store';
import type { ExtensionMessage, IssueImpact } from './types';
import WcagExpertHeader from './components/WcagExpertHeader.vue';
import PageChangedBanner from './components/PageChangedBanner.vue';
import ScanSummary from './components/ScanSummary.vue';
import AffectedElements from './components/AffectedElements.vue';
import SelectedElement from './components/SelectedElement.vue';
import IssuesList from './components/IssuesList.vue';
import EmptyState from './components/EmptyState.vue';
import ExportPreview from './components/ExportPreview.vue';

const store = useStore(); 

let port: chrome.runtime.Port | null = null;
const reconnecting = ref(false);

function getTabIdFromUrl(): number | null {
	const params = new URLSearchParams(window.location.search);
	const tabIdStr = params.get('tabId');
	return tabIdStr ? parseInt(tabIdStr, 10) : null;
}

function connectToBackground(): void {
	const tabId = store.state.tabId;
	if (tabId === null) return;

	try {
		port = chrome.runtime.connect({ name: 'ui' });
		port.postMessage({ type: 'UI_INIT', tabId });
		port.onMessage.addListener(onPortMessage);
		port.onDisconnect.addListener(onPortDisconnect);
		store.setConnected(true);
		reconnecting.value = false;
	} catch (error) {
		console.error('[WCAG Expert] Failed to connect:', error);
		store.setConnected(false);
		reconnecting.value = false;
	}
}

function onPortDisconnect(): void {
	port = null;
	store.setConnected(false);

	// Check if it was an actual error
	const lastError = chrome.runtime.lastError;
	if (lastError) {
		console.warn('[WCAG Expert] Port disconnected:', lastError.message);
	}

	// Auto-reconnect after a short delay
	if (!reconnecting.value) {
		reconnecting.value = true;
		setTimeout(() => {
			if (!store.state.connected) {
				console.log('[WCAG Expert] Auto-reconnecting...');
				connectToBackground();
			}
		}, 1000);
	}
}

function reconnect(): void {
	if (reconnecting.value) return;

	reconnecting.value = true;
	connectToBackground();
}

function sendMessage(message: ExtensionMessage): boolean {
	if (!port || !store.state.connected) {
		console.warn('[WCAG Expert] Cannot send message: not connected');
		return false;
	}

	try {
		port.postMessage(message);
		return true;
	} catch (error) {
		console.error('[WCAG Expert] Failed to send message:', error);
		store.setConnected(false);
		port = null;
		return false;
	}
}

function runScan(): void {
	if (store.state.tabId === null) return;
	store.setScanning(true);
	if (!sendMessage({ type: 'RUN_SCAN', tabId: store.state.tabId })) {
		store.setScanning(false);
	}
}

function startInspect(): void {
	if (store.state.tabId === null) return;
	store.setInspectActive(true);
	if (!sendMessage({ type: 'START_INSPECT', tabId: store.state.tabId })) {
		store.setInspectActive(false);
	}
}

function stopInspect(): void {
	if (store.state.tabId === null) return;
	store.setInspectActive(false);
	sendMessage({ type: 'STOP_INSPECT', tabId: store.state.tabId });
}

function toggleAutoScan(): void {
	if (store.state.tabId === null) return;
	const newValue = !store.state.autoScan;
	store.setAutoScan(newValue);
	sendMessage({ type: 'SET_AUTO_SCAN', tabId: store.state.tabId, enabled: newValue });
}

function exportJson(): void {
	if (store.state.tabId === null) return;
	sendMessage({ type: 'EXPORT_JSON', tabId: store.state.tabId });
}

function closeUi(): void {
	if (store.state.tabId === null) return;
	sendMessage({ type: 'CLOSE_UI', tabId: store.state.tabId });
}

function clearSelection(): void {
	if (store.state.tabId === null) return;
	store.clearSelection();
	sendMessage({ type: 'CLEAR_SELECTION', tabId: store.state.tabId });
}

function scrollToNode(): void {
	if (store.state.tabId === null || !store.state.selectedNode) return;
	sendMessage({
		type: 'SCROLL_TO_NODE',
		tabId: store.state.tabId,
		nodeId: store.state.selectedNode.nodeId,
	});
}

function selectNode(nodeId: string): void {
	if (store.state.tabId === null) return;
	sendMessage({ type: 'SELECT_NODE_BY_ID', tabId: store.state.tabId, nodeId });
}


function onPortMessage(message: ExtensionMessage): void {
	switch (message.type) {
		case 'SCAN_RESULT':
			if ('result' in message) {
				store.setScanResult(message.result, message.progress);
			}
			break;

		case 'SELECTION_CHANGED':
			if ('node' in message && 'issues' in message) {
				store.setSelection(message.node, message.issues);
				store.setInspectActive(false);
			}
			break;

		case 'PAGE_CHANGED':
			store.setPageChanged(true);
			break;

		case 'EXPORT_JSON_RESULT':
			if ('json' in message) {
				store.setLastExportJson(message.json);
			}
			break;

		case 'ERROR':
			if ('message' in message) {
				console.warn('[WCAG Expert UI]', message.message);
			}
			break;
	}
}

onMounted(() => {
	const tabId = getTabIdFromUrl();
	if (tabId === null) {
		console.error('[WCAG Expert] No tabId in URL');
		return;
	}

	store.setTabId(tabId);
	connectToBackground();

	// Run initial scan if connected
	if (store.state.connected) {
		runScan();
	}
});

const totalIssues = computed(() => store.getTotalIssueCount());
const affectedNodesCount = computed(() => store.getAffectedNodeCount());
const affectedNodesList = computed(() => store.getAffectedNodes());
const hasSelection = computed(() => store.state.selectedNode !== null);
const hasScanResults = computed(() => store.state.scan !== null);
const isScanning = computed(() => store.state.scanning);
const scanProgress = computed(() => store.state.scanProgress);
const isDisconnected = computed(() => !store.state.connected);

// Impact filter state
const impactFilters = computed(() => store.getImpactFilters());
const impactCounts = computed(() => store.getImpactCounts());
// Check if there are ANY issues (unfiltered) - used to show filter section
const hasAnyIssues = computed(() => store.getTotalUnfilteredIssueCount() > 0);

function toggleImpactFilter(impact: IssueImpact): void {
	store.toggleImpactFilter(impact);
}
</script>

<template>
	<div class="wcag-expert-app wcag-expert-dock">
		<WcagExpertHeader
			:scanning="store.state.scanning"
			:inspect-active="store.state.inspectActive"
			:auto-scan="store.state.autoScan"
			@scan="runScan"
			@start-inspect="startInspect"
			@stop-inspect="stopInspect"
			@toggle-auto-scan="toggleAutoScan"
			@export="exportJson"
			@close="closeUi"
		/>

		<!-- Disconnected Banner -->
		<div
			v-if="isDisconnected"
			class="wcag-expert-dock__disconnected"
		>
			<span v-if="reconnecting">Reconnecting...</span>
			<template v-else>
				<span>Connection lost</span>
				<button
					class="wcag-expert-button"
					@click="reconnect"
				>
					Reconnect
				</button>
			</template>
		</div>

		<PageChangedBanner
			v-if="store.state.pageChanged && !isDisconnected"
			:auto-scan="store.state.autoScan"
			@rescan="runScan"
		/>

		<div class="wcag-expert-dock__content">
			<!-- Summary Section -->
			<section
				v-if="hasScanResults || isScanning"
				class="wcag-expert-section wcag-expert-section--summary"
			>
				<ScanSummary
					:total-issues="totalIssues"
					:affected-nodes="affectedNodesCount"
					:progress="scanProgress"
				/>
			</section>

		<!-- Affected Elements Section -->
		<section
			v-if="hasScanResults && hasAnyIssues"
			class="wcag-expert-section wcag-expert-section--elements"
		>
			<AffectedElements
				:nodes="affectedNodesList"
				:selected-node-id="store.state.selectedNode?.nodeId ?? null"
				:impact-filters="impactFilters"
				:impact-counts="impactCounts"
				@select-node="selectNode"
				@toggle-filter="toggleImpactFilter"
			/>
		</section>

			<!-- Selected Element Section -->
			<section
				v-if="hasSelection && store.state.selectedNode"
				class="wcag-expert-section wcag-expert-section--selected"
			>
			<SelectedElement
				:node="store.state.selectedNode"
				@clear="clearSelection"
				@scroll-to="scrollToNode"
			/>
			</section>

			<!-- Issues Section -->
			<section
				v-if="hasSelection"
				class="wcag-expert-section wcag-expert-section--issues"
			>
				<IssuesList :issues="store.state.selectedIssues" />
			</section>

		<!-- Empty State Section -->
		<section
			v-if="hasScanResults && !hasAnyIssues"
			class="wcag-expert-section wcag-expert-section--empty"
		>
			<EmptyState message="No accessibility issues found on this page." />
		</section>

			<!-- Export Preview Section -->
			<section
				v-if="store.state.lastExportJson"
				class="wcag-expert-section wcag-expert-section--export"
			>
				<ExportPreview :json="store.state.lastExportJson" />
			</section>
		</div>
	</div>
</template>
