import type { AxeResults } from 'axe-core';
import type {
	Issue,
	IssueCategory,
	IssueImpact,
	NodeInfo,
	NodeIssues,
	ScanResult,
	WcagLevel,
} from '@/ui/types';
import type { RuleViolation } from './types';
import { getCategoryForRule, getDefaultWhatToDo, getGuidance, getW3cHelpUrl, getWcagCriterionTitle } from '@/knowledge/guidance';

function mapImpact(impact: string | undefined | null): IssueImpact {
	switch (impact) {
		case 'critical':
		case 'serious':
		case 'moderate':
		case 'minor':
			return impact;
		default:
			return 'unknown';
	}
}

function getOpeningTag(el: Element): string {
	// Clone without children to get just the opening tag
	const clone = el.cloneNode(false) as Element;
	const html = clone.outerHTML;

	// For void elements (self-closing), return as-is
	const voidElements = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];
	if (voidElements.includes(el.tagName.toLowerCase())) {
		return html;
	}

	// Remove the closing tag portion (e.g., "</div>" from "<div class='foo'></div>")
	const closingTag = `</${el.tagName.toLowerCase()}>`;
	if (html.endsWith(closingTag)) {
		return html.slice(0, -closingTag.length);
	}

	return html;
}

function isWcagExpertElement(el: Element): boolean {
	// Skip WCAG Expert's own UI elements
	if (el.id === 'wcag-expert-root' || el.id === 'wcag-expert-frame') {
		return true;
	}
	if (el.classList.contains('wcag-expert-frame') || el.classList.contains('wcag-expert-highlight-box')) {
		return true;
	}
	// Check if element is inside WCAG Expert root
	if (el.closest('#wcag-expert-root')) {
		return true;
	}
	return false;
}

export function normalizeScanResults(
	results: AxeResults,
	ensureNodeId: (el: Element) => string
): ScanResult {
	console.time('[WCAG Expert] normalize results');
	console.time('[WCAG Expert] normalize: process violations');

	const nodes: Record<string, NodeIssues> = {};
	const elementsByNodeId: Map<string, Element> = new Map();
	let issueIndex = 0;

	for (const violation of results.violations) {
		const ruleId = violation.id;
		const category: IssueCategory = getCategoryForRule(ruleId);
		const guidance = getGuidance(ruleId);

		for (const node of violation.nodes) {
			// Get the first selector from the target array
			const primarySelector = Array.isArray(node.target[0])
				? node.target[0].join(' ')
				: String(node.target[0]);

			// Try to find the element
			let el: Element | null = null;
			try {
				el = document.querySelector(primarySelector);
			} catch {
				// Invalid selector, skip
				continue;
			}

			if (!el) continue;

			// Skip WCAG Expert's own UI elements
			if (isWcagExpertElement(el)) continue;

			// Get or create node ID
			const nodeId = ensureNodeId(el);
			elementsByNodeId.set(nodeId, el);

			// Create node info if not exists (domOrder will be set later)
			if (!nodes[nodeId]) {
				const nodeInfo: NodeInfo = {
					nodeId,
					tagName: el.tagName.toLowerCase(),
					id: el.id || '',
					classList: Array.from(el.classList),
					primarySelector,
					snippet: getOpeningTag(el),
					domOrder: 0,
				};
				nodes[nodeId] = {
					node: nodeInfo,
					issues: [],
				};
			}

			// Extract failure details from check results
			const failureDetails: string[] = [];
			for (const check of [...node.any, ...node.all, ...node.none]) {
				if (check.message) {
					failureDetails.push(check.message);
				}
			}

			// Create issue with W3C documentation URL and criterion title
			const issue: Issue = {
				issueId: `${ruleId}:${issueIndex}:${nodeId}`,
				ruleId,
				category,
				impact: mapImpact(violation.impact),
				summary: violation.help,
				description: violation.description,
				helpUrl: getW3cHelpUrl(ruleId),
				wcag: guidance?.wcag ?? [],
				targets: node.target.map((t) => (Array.isArray(t) ? t.join(' ') : String(t))),
				nodeId,
				whatToDo: guidance?.whatToDo ?? getDefaultWhatToDo(ruleId),
				failureDetails,
				wcagCriterionTitle: getWcagCriterionTitle(ruleId),
			};

			nodes[nodeId].issues.push(issue);
			issueIndex++;
		}
	}

	console.timeEnd('[WCAG Expert] normalize: process violations');
	console.time('[WCAG Expert] normalize: sort DOM order');

	// Calculate DOM order for all collected elements
	const sortedNodeIds = Array.from(elementsByNodeId.entries())
		.sort(([, elA], [, elB]) => {
			// compareDocumentPosition returns a bitmask
			// DOCUMENT_POSITION_FOLLOWING (4) means elB follows elA
			const position = elA.compareDocumentPosition(elB);
			if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
				return -1; // elA comes first
			}
			if (position & Node.DOCUMENT_POSITION_PRECEDING) {
				return 1; // elB comes first
			}
			return 0;
		})
		.map(([nodeId]) => nodeId);

	// Assign DOM order to each node
	sortedNodeIds.forEach((nodeId, index) => {
		if (nodes[nodeId]) {
			nodes[nodeId].node.domOrder = index;
		}
	});

	console.timeEnd('[WCAG Expert] normalize: sort DOM order');

	const scanResult: ScanResult = {
		url: window.location.href,
		title: document.title,
		timestamp: Date.now(),
		standard: 'WCAG_2_2',
		levels: ['A', 'AA', 'AAA'] as WcagLevel[],
		nodes,
	};

	console.timeEnd('[WCAG Expert] normalize results');
	console.log(`[WCAG Expert] normalized to ${Object.keys(nodes).length} unique nodes, ${issueIndex} total issues`);

	return scanResult;
}

/**
 * Normalize native rule results into ScanResult format
 */
export function normalizeQuickResults(
	quickResults: RuleViolation[],
	ensureNodeId: (el: Element) => string
): ScanResult {
	console.time('[WCAG Expert] normalize quick results');

	const nodes: Record<string, NodeIssues> = {};
	const elementsByNodeId: Map<string, Element> = new Map();
	let issueIndex = 0;

	for (const violation of quickResults) {
		const ruleId = violation.ruleId;
		const category: IssueCategory = getCategoryForRule(ruleId);
		const guidance = getGuidance(ruleId);

		for (const nodeData of violation.nodes) {
			const el = nodeData.element;

			// Skip WCAG Expert's own UI elements
			if (isWcagExpertElement(el)) continue;

			// Get or create node ID
			const nodeId = ensureNodeId(el);
			elementsByNodeId.set(nodeId, el);

			// Create node info if not exists
			if (!nodes[nodeId]) {
				const nodeInfo: NodeInfo = {
					nodeId,
					tagName: el.tagName.toLowerCase(),
					id: el.id || '',
					classList: Array.from(el.classList),
					primarySelector: nodeData.target,
					snippet: getOpeningTag(el),
					domOrder: 0,
				};
				nodes[nodeId] = {
					node: nodeInfo,
					issues: [],
				};
			}

			// Create issue
			const issue: Issue = {
				issueId: `quick:${ruleId}:${issueIndex}:${nodeId}`,
				ruleId,
				category,
				impact: violation.impact,
				summary: violation.help,
				description: violation.description,
				helpUrl: getW3cHelpUrl(ruleId),
				wcag: guidance?.wcag ?? [],
				targets: [nodeData.target],
				nodeId,
				whatToDo: guidance?.whatToDo ?? getDefaultWhatToDo(ruleId),
				failureDetails: [nodeData.failureSummary],
				wcagCriterionTitle: getWcagCriterionTitle(ruleId),
			};

			nodes[nodeId].issues.push(issue);
			issueIndex++;
		}
	}

	// Calculate DOM order
	const sortedNodeIds = Array.from(elementsByNodeId.entries())
		.sort(([, elA], [, elB]) => {
			const position = elA.compareDocumentPosition(elB);
			if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
			if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
			return 0;
		})
		.map(([nodeId]) => nodeId);

	sortedNodeIds.forEach((nodeId, index) => {
		if (nodes[nodeId]) {
			nodes[nodeId].node.domOrder = index;
		}
	});

	console.timeEnd('[WCAG Expert] normalize quick results');
	console.log(`[WCAG Expert] quick results: ${Object.keys(nodes).length} nodes, ${issueIndex} issues`);

	return {
		url: window.location.href,
		title: document.title,
		timestamp: Date.now(),
		standard: 'WCAG_2_2',
		levels: ['A', 'AA', 'AAA'] as WcagLevel[],
		nodes,
	};
}

/**
 * Recalculate DOM order for all nodes after merging results
 */
export function recalculateDomOrder(
	nodes: Record<string, NodeIssues>,
	getByNodeId: (nodeId: string) => Element | null
): void {
	// Collect elements for all nodes
	const elementsByNodeId = new Map<string, Element>();
	for (const nodeId of Object.keys(nodes)) {
		const el = getByNodeId(nodeId);
		if (el) {
			elementsByNodeId.set(nodeId, el);
		}
	}

	// Sort by DOM order
	const sortedNodeIds = Array.from(elementsByNodeId.entries())
		.sort(([, elA], [, elB]) => {
			const position = elA.compareDocumentPosition(elB);
			if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
			if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
			return 0;
		})
		.map(([nodeId]) => nodeId);

	// Assign DOM order to each node
	sortedNodeIds.forEach((nodeId, index) => {
		if (nodes[nodeId]) {
			nodes[nodeId].node.domOrder = index;
		}
	});
}

