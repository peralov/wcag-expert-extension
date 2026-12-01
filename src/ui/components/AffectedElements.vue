<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue';
import type { NodeIssues, IssueImpact } from '../types';

type AffectedNode = NodeIssues & { highestImpact: string };

const IMPACT_LABELS: Record<IssueImpact, string> = {
	critical: 'Critical',
	serious: 'Serious',
	moderate: 'Moderate',
	minor: 'Minor',
	unknown: 'Unknown',
};

const props = defineProps<{
	nodes: AffectedNode[];
	selectedNodeId: string | null;
	impactFilters: Set<IssueImpact>;
	impactCounts: Record<IssueImpact, number>;
}>();

const emit = defineEmits<{
	selectNode: [nodeId: string];
	toggleFilter: [impact: IssueImpact];
}>();

// Filter impacts that have any issues
const activeImpacts = computed(() => {
	return (['critical', 'serious', 'moderate', 'minor'] as IssueImpact[]).filter(
		impact => props.impactCounts[impact] > 0
	);
});

// Store refs to each list item
const itemRefs = ref<Map<string, HTMLElement>>(new Map());

function setItemRef(nodeId: string, el: HTMLElement | null): void {
	if (el) {
		itemRefs.value.set(nodeId, el);
	} else {
		itemRefs.value.delete(nodeId);
	}
}

// Watch for selection changes and scroll into view
watch(() => props.selectedNodeId, async (newId) => {
	if (!newId) return;

	// Wait for DOM update
	await nextTick();

	const el = itemRefs.value.get(newId);
	if (el) {
		el.scrollIntoView({
			behavior: 'smooth',
			block: 'nearest',
		});
	}
});

function formatElementLabel(tagName: string, id: string, classList: string[]): string {
	let label = `<${tagName}>`;
	if (id) {
		label += `#${id}`;
	} else if (classList.length > 0) {
		label += `.${classList[0]}`;
	}
	return label;
}
</script>

<template>
	<h2 class="wcag-expert-section__title">
		Affected Elements
	</h2>
	
	<!-- Impact Filter Toggles -->
	<div v-if="activeImpacts.length > 1" class="wcag-expert-filters">
		<button
			v-for="impact in activeImpacts"
			:key="impact"
			:class="[
				'wcag-expert-filters__toggle',
				`wcag-expert-filters__toggle--${impact}`,
				{ 'wcag-expert-filters__toggle--active': impactFilters.has(impact) }
			]"
			:title="`${impactFilters.has(impact) ? 'Hide' : 'Show'} ${IMPACT_LABELS[impact]} issues`"
			@click="emit('toggleFilter', impact)"
		>
			<span class="wcag-expert-filters__label">{{ IMPACT_LABELS[impact] }}</span>
			<span class="wcag-expert-filters__count">{{ impactCounts[impact] }}</span>
		</button>
	</div>
	
	<ul v-if="nodes.length > 0" class="wcag-expert-nodes">
		<li
			v-for="nodeData in nodes"
			:key="nodeData.node.nodeId"
			:ref="(el) => setItemRef(nodeData.node.nodeId, el as HTMLElement)"
			:class="[
				'wcag-expert-nodes__item',
				`wcag-expert-nodes__item--${nodeData.highestImpact}`,
				{ 'wcag-expert-nodes__item--selected': selectedNodeId === nodeData.node.nodeId }
			]"
			@click="emit('selectNode', nodeData.node.nodeId)"
		>
			<span class="wcag-expert-nodes__label">
				{{ formatElementLabel(nodeData.node.tagName, nodeData.node.id, nodeData.node.classList) }}
			</span>
			<span class="wcag-expert-nodes__count">
				{{ nodeData.issues.length }} issue{{ nodeData.issues.length !== 1 ? 's' : '' }}
			</span>
		</li>
	</ul>
	<p v-else class="wcag-expert-nodes__empty">
		All issues hidden by filters. Click a filter above to show issues.
	</p>
</template>
