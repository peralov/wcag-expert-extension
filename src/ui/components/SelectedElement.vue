<script setup lang="ts">
import type { NodeInfo } from '../types';

defineProps<{
	node: NodeInfo;
}>();

const emit = defineEmits<{
	clear: [];
	scrollTo: [];
}>();
</script>

<template>
	<div class="wcag-expert-section__header">
		<h2 class="wcag-expert-section__title">
			Selected Element
		</h2>
		<button
			class="wcag-expert-button wcag-expert-button--small"
			@click="emit('clear')"
		>
			Clear
		</button>
	</div>
	<div class="wcag-expert-element">
		<p class="wcag-expert-element__tag">
			&lt;{{ node.tagName }}&gt;
		</p>
		<p
			v-if="node.id"
			class="wcag-expert-element__id"
		>
			ID: {{ node.id }}
		</p>
		<p
			v-if="node.classList.length"
			class="wcag-expert-element__classes"
		>
			Classes: {{ node.classList.join(', ') }}
		</p>
		<pre class="wcag-expert-element__snippet">{{ node.snippet }}</pre>
		<div class="wcag-expert-element__actions">
			<button
				class="wcag-expert-button wcag-expert-button--small"
				title="Scroll element into view"
				@click="emit('scrollTo')"
			>
				Scroll to
			</button>
		</div>
	</div>
</template>
