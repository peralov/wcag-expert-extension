<script setup lang="ts">
defineProps<{
	scanning: boolean;
	inspectActive: boolean;
	autoScan: boolean;
}>();

const emit = defineEmits<{
	scan: [];
	startInspect: [];
	stopInspect: [];
	toggleAutoScan: [];
	export: [];
	close: [];
}>();
</script>

<template>
	<header class="wcag-expert-dock__header">
		<h1 class="wcag-expert-dock__title">
			WCAG Expert
		</h1>
		<div class="wcag-expert-dock__controls">
			<button
				class="wcag-expert-button"
				:disabled="scanning"
				title="Run accessibility scan"
				@click="emit('scan')"
			>
				{{ scanning ? 'Scanning...' : 'Scan' }}
			</button>
			<button
				class="wcag-expert-button"
				:class="{ 'wcag-expert-button--active': inspectActive }"
				title="Click to inspect an element"
				@click="inspectActive ? emit('stopInspect') : emit('startInspect')"
			>
				{{ inspectActive ? 'Stop' : 'Inspect' }}
			</button>
			<button
				class="wcag-expert-button"
				:class="{ 'wcag-expert-button--active': autoScan }"
				title="Auto-scan on page navigation"
				@click="emit('toggleAutoScan')"
			>
				Auto
			</button>
			<button
				class="wcag-expert-button"
				title="Export scan results as JSON"
				@click="emit('export')"
			>
				Export
			</button>
			<button
				class="wcag-expert-button wcag-expert-button--close"
				title="Close WCAG Expert"
				@click="emit('close')"
			>
				×
			</button>
		</div>
	</header>
</template>
