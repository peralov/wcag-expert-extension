// WCAG Level types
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

// Issue categories
export type IssueCategory = 'Labels' | 'Images' | 'ARIA' | 'Landmarks' | 'Other';

// Issue impact levels
export type IssueImpact = 'critical' | 'serious' | 'moderate' | 'minor' | 'unknown';

// Individual accessibility issue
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
	failureDetails: string[];
	wcagCriterionTitle: string | null;
}

// Information about a DOM node
export interface NodeInfo {
	nodeId: string;
	tagName: string;
	id: string;
	classList: string[];
	primarySelector: string;
	snippet: string;
	domOrder: number;
}

// Node with associated issues
export interface NodeIssues {
	node: NodeInfo;
	issues: Issue[];
}

// Complete scan result
export interface ScanResult {
	url: string;
	title: string;
	timestamp: number;
	standard: 'WCAG_2_2';
	levels: WcagLevel[];
	nodes: Record<string, NodeIssues>;
}

// Scan phase names for progressive scanning
export type ScanPhaseName =
	| 'quick'      // Native DOM checks (instant)
	| 'wcag'       // All WCAG rules (one scan)
	| 'contrast'   // Color contrast (separate)
	| 'complete';  // All done

// Scan progress information
export interface ScanProgress {
	phase: ScanPhaseName;
	label: string;
	currentPhase: number;
	totalPhases: number;
}

// Dock position
export type DockPosition = 'right' | 'bottom';

// Message types for communication between background, content, and UI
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
	| 'EXPORT_JSON'
	| 'EXPORT_JSON_RESULT'
	| 'CLOSE_UI'
	| 'SET_AUTO_SCAN'
	| 'PAGE_CHANGED'
	| 'ERROR';

// Base message structure
interface BaseMessage {
	type: MessageType;
	tabId?: number;
}

// Specific message types
export interface ToggleUiMessage extends BaseMessage {
	type: 'TOGGLE_UI';
	tabId: number;
}

export interface UiInitMessage extends BaseMessage {
	type: 'UI_INIT';
	tabId: number;
}

export interface ContentInitMessage extends BaseMessage {
	type: 'CONTENT_INIT';
	tabId: number;
}

export interface RunScanMessage extends BaseMessage {
	type: 'RUN_SCAN';
	tabId: number;
}

export interface ScanResultMessage extends BaseMessage {
	type: 'SCAN_RESULT';
	tabId: number;
	result: ScanResult;
	progress?: ScanProgress;  // Present during progressive scanning
}

export interface StartInspectMessage extends BaseMessage {
	type: 'START_INSPECT';
	tabId: number;
}

export interface StopInspectMessage extends BaseMessage {
	type: 'STOP_INSPECT';
	tabId: number;
}

export interface SelectNodeByIdMessage extends BaseMessage {
	type: 'SELECT_NODE_BY_ID';
	tabId: number;
	nodeId: string;
}

export interface SelectionChangedMessage extends BaseMessage {
	type: 'SELECTION_CHANGED';
	tabId: number;
	node: NodeInfo;
	issues: Issue[];
}

export interface ClearSelectionMessage extends BaseMessage {
	type: 'CLEAR_SELECTION';
	tabId: number;
}

export interface ScrollToNodeMessage extends BaseMessage {
	type: 'SCROLL_TO_NODE';
	tabId: number;
	nodeId: string;
}

export interface ExportJsonMessage extends BaseMessage {
	type: 'EXPORT_JSON';
	tabId: number;
}

export interface ExportJsonResultMessage extends BaseMessage {
	type: 'EXPORT_JSON_RESULT';
	tabId: number;
	json: string;
}

export interface CloseUiMessage extends BaseMessage {
	type: 'CLOSE_UI';
	tabId: number;
}

export interface SetAutoScanMessage extends BaseMessage {
	type: 'SET_AUTO_SCAN';
	tabId: number;
	enabled: boolean;
}

export interface PageChangedMessage extends BaseMessage {
	type: 'PAGE_CHANGED';
	tabId: number;
	url: string;
}

export interface ErrorMessage extends BaseMessage {
	type: 'ERROR';
	tabId: number;
	message: string;
}

// Union of all message types
export type ExtensionMessage =
	| ToggleUiMessage
	| UiInitMessage
	| ContentInitMessage
	| RunScanMessage
	| ScanResultMessage
	| StartInspectMessage
	| StopInspectMessage
	| SelectNodeByIdMessage
	| SelectionChangedMessage
	| ClearSelectionMessage
	| ScrollToNodeMessage
	| ExportJsonMessage
	| ExportJsonResultMessage
	| CloseUiMessage
	| SetAutoScanMessage
	| PageChangedMessage
	| ErrorMessage;

