<script setup lang="ts">
defineProps<{
	json: string;
}>();
</script>

<template>
	<h2 class="wcag-expert-section__title">
		Export Preview
	</h2>
	<pre class="wcag-expert-export__json">{{ json }}</pre>
</template>
