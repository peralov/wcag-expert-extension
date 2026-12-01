<script setup lang="ts">
import type { ScanProgress } from '@/ui/types';

defineProps<{
	totalIssues: number;
	affectedNodes: number;
	progress: ScanProgress | null;
}>();
</script>

<template>
	<h2 class="wcag-expert-section__title">
		Summary
	</h2>
	<p class="wcag-expert-summary">
		<strong>{{ totalIssues }}</strong> issue{{ totalIssues !== 1 ? 's' : '' }} found on
		<strong>{{ affectedNodes }}</strong> element{{ affectedNodes !== 1 ? 's' : '' }}
	</p>
	<p
		v-if="progress"
		class="wcag-expert-summary__progress"
	>
		<span class="wcag-expert-summary__phase">{{ progress.label }}</span>
		<span class="wcag-expert-summary__bar">
			<span
				class="wcag-expert-summary__fill"
				:style="{ width: `${(progress.currentPhase / progress.totalPhases) * 100}%` }"
			/>
		</span>
		<span class="wcag-expert-summary__step">{{ progress.currentPhase }}/{{ progress.totalPhases }}</span>
	</p>
</template>

<style lang="scss">
.wcag-expert-summary__progress {
	display: flex;
	align-items: center;
	gap: var(--sr-spacing-sm);
	margin-top: var(--sr-spacing-xs);
	font-size: var(--sr-font-size-sm);
	color: var(--sr-color-text-muted);
}

.wcag-expert-summary__phase {
	flex-shrink: 0;
	min-width: 100px;
}

.wcag-expert-summary__bar {
	flex: 1;
	height: 4px;
	background: var(--sr-color-surface);
	border-radius: 2px;
	overflow: hidden;
}

.wcag-expert-summary__fill {
	display: block;
	height: 100%;
	background: var(--sr-color-accent);
	border-radius: 2px;
	transition: width 0.3s ease;
}

.wcag-expert-summary__step {
	flex-shrink: 0;
	font-family: var(--sr-font-family-mono);
	font-size: var(--sr-font-size-xs);
}
</style>
