<script setup lang="ts">
defineProps<{
	message: string;
}>();
</script>

<template>
	<p class="wcag-expert-empty">
		{{ message }}
	</p>
</template>
