<script setup lang="ts">
defineProps<{
	autoScan: boolean;
}>();

const emit = defineEmits<{
	rescan: [];
}>();
</script>

<template>
	<div class="wcag-expert-dock__rescan">
		<span v-if="autoScan">Page changed — rescanning...</span>
		<template v-else>
			<span>Page has changed</span>
			<button
				class="wcag-expert-button"
				@click="emit('rescan')"
			>
				Rescan
			</button>
		</template>
	</div>
</template>
