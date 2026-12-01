import { reactive, readonly } from 'vue';
import type {
	Issue,
	IssueImpact,
	NodeInfo,
	ScanProgress,
	ScanResult,
} from '@/ui/types';

// All impact levels in severity order
export const IMPACT_LEVELS: IssueImpact[] = ['critical', 'serious', 'moderate', 'minor'];

interface AppState {
	tabId: number | null;
	scanning: boolean;
	scanProgress: ScanProgress | null;
	scan: ScanResult | null;
	selectedNode: NodeInfo | null;
	selectedIssues: Issue[];
	pageChanged: boolean;
	inspectActive: boolean;
	autoScan: boolean;
	lastExportJson: string;
	connected: boolean;
	// Impact filter: which levels to show (all enabled by default)
	impactFilters: Set<IssueImpact>;
}

const state = reactive<AppState>({
	tabId: null,
	scanning: false,
	scanProgress: null,
	scan: null,
	selectedNode: null,
	selectedIssues: [],
	pageChanged: false,
	inspectActive: false,
	autoScan: true,
	lastExportJson: '',
	connected: false,
	impactFilters: new Set(IMPACT_LEVELS),
});

export function useStore() {
	return {
		state: readonly(state),

		setTabId(tabId: number) {
			state.tabId = tabId;
		},

		setAutoScan(enabled: boolean) {
			state.autoScan = enabled;
		},

		setScanning(scanning: boolean) {
			state.scanning = scanning;
			if (scanning) {
				state.scanProgress = null;
			}
		},

		setScanResult(result: ScanResult, progress?: ScanProgress) {
			state.scan = result;
			state.scanProgress = progress ?? null;
			// Only stop scanning when complete
			if (!progress || progress.phase === 'complete') {
				state.scanning = false;
				state.scanProgress = null;
			}
			state.pageChanged = false;
		},

		setSelection(node: NodeInfo, issues: Issue[]) {
			state.selectedNode = node;
			state.selectedIssues = issues;
		},

		clearSelection() {
			state.selectedNode = null;
			state.selectedIssues = [];
		},

		setPageChanged(changed: boolean) {
			state.pageChanged = changed;
		},

		setInspectActive(active: boolean) {
			state.inspectActive = active;
		},

		setLastExportJson(json: string) {
			state.lastExportJson = json;
		},

		setConnected(connected: boolean) {
			state.connected = connected;
			// Reset scanning state if disconnected
			if (!connected) {
				state.scanning = false;
			}
		},

		toggleImpactFilter(impact: IssueImpact) {
			if (state.impactFilters.has(impact)) {
				// Don't allow disabling all filters
				if (state.impactFilters.size > 1) {
					state.impactFilters.delete(impact);
				}
			} else {
				state.impactFilters.add(impact);
			}
		},

		setAllImpactFilters(enabled: boolean) {
			if (enabled) {
				state.impactFilters = new Set(IMPACT_LEVELS);
			} else {
				// Keep at least one filter
				state.impactFilters = new Set(['critical']);
			}
		},

		getImpactFilters(): Set<IssueImpact> {
			return state.impactFilters;
		},

		getTotalIssueCount(): number {
			if (!state.scan) return 0;
			// Count only issues matching the current filters
			return Object.values(state.scan.nodes).reduce(
				(sum, nodeIssues) => sum + nodeIssues.issues.filter(
					issue => state.impactFilters.has(issue.impact as IssueImpact)
				).length,
				0
			);
		},

		// Get total unfiltered count for display
		getTotalUnfilteredIssueCount(): number {
			if (!state.scan) return 0;
			return Object.values(state.scan.nodes).reduce(
				(sum, nodeIssues) => sum + nodeIssues.issues.length,
				0
			);
		},

		getAffectedNodeCount(): number {
			if (!state.scan) return 0;
			// Count only nodes with issues matching the current filters
			return Object.values(state.scan.nodes).filter(
				nodeIssues => nodeIssues.issues.some(
					issue => state.impactFilters.has(issue.impact as IssueImpact)
				)
			).length;
		},

		getAffectedNodes() {
			if (!state.scan) return [];

			const impactOrder: Record<string, number> = {
				critical: 0,
				serious: 1,
				moderate: 2,
				minor: 3,
				unknown: 4,
			};

			return Object.values(state.scan.nodes)
				.map((nodeIssues) => {
					// Filter issues based on enabled impact filters
					const filteredIssues = nodeIssues.issues.filter(
						issue => state.impactFilters.has(issue.impact as IssueImpact)
					);

					// Get the highest severity issue for this node (from filtered issues)
					const highestImpact = filteredIssues.reduce((highest, issue) => {
						const currentOrder = impactOrder[issue.impact] ?? 4;
						const highestOrder = impactOrder[highest] ?? 4;
						return currentOrder < highestOrder ? issue.impact : highest;
					}, 'unknown');

					return {
						...nodeIssues,
						issues: filteredIssues,
						highestImpact,
					};
				})
				// Only include nodes that have at least one issue after filtering
				.filter(nodeData => nodeData.issues.length > 0)
				.sort((a, b) => {
					// Sort by DOM order (as elements appear on the page)
					return a.node.domOrder - b.node.domOrder;
				});
		},

		// Get counts by impact level for the filter badges
		getImpactCounts(): Record<IssueImpact, number> {
			const counts: Record<IssueImpact, number> = {
				critical: 0,
				serious: 0,
				moderate: 0,
				minor: 0,
				unknown: 0,
			};

			if (!state.scan) return counts;

			Object.values(state.scan.nodes).forEach(nodeIssues => {
				nodeIssues.issues.forEach(issue => {
					const impact = issue.impact as IssueImpact;
					if (impact in counts) {
						counts[impact]++;
					}
				});
			});

			return counts;
		},
	};
}
