<script setup lang="ts">
import type { Issue } from '../types';

defineProps<{
	issues: Issue[];
}>();

function getImpactClass(impact: string): string {
	return `wcag-expert-issue--${impact}`;
}

function getHelpLinkText(issue: Issue): string {
	// Use WCAG criterion title if available, otherwise fall back to ruleId
	if (issue.wcagCriterionTitle) {
		return issue.wcagCriterionTitle;
	}
	// Fallback: format ruleId as title (e.g., "image-alt" → "Image Alt")
	return issue.ruleId
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}
</script>

<template>
	<h2 class="wcag-expert-section__title">
		Issues ({{ issues.length }})
	</h2>
	<p
		v-if="issues.length === 0"
		class="wcag-expert-no-issues"
	>
		No issues found for this element.
	</p>
	<ul
		v-else
		class="wcag-expert-list"
	>
		<li
			v-for="issue in issues"
			:key="issue.issueId"
			:class="['wcag-expert-list__item', 'wcag-expert-issue', getImpactClass(issue.impact)]"
		>
			<div class="wcag-expert-issue__header">
				<span class="wcag-expert-issue__category">{{ issue.category }}</span>
				<span class="wcag-expert-issue__impact">{{ issue.impact }}</span>
			</div>
			<p class="wcag-expert-issue__summary">
				{{ issue.summary }}
			</p>
			<div
				v-if="issue.failureDetails.length"
				class="wcag-expert-issue__details"
			>
				<ul class="wcag-expert-issue__bullets">
					<li
						v-for="(detail, idx) in issue.failureDetails"
						:key="idx"
					>
						{{ detail }}
					</li>
				</ul>
			</div>
			<p
				v-if="issue.whatToDo.length"
				class="wcag-expert-issue__fix"
			>
				<strong>Fix:</strong> {{ issue.whatToDo[0] }}
			</p>
			<a
				:href="issue.helpUrl"
				target="_blank"
				rel="noopener noreferrer"
				class="wcag-expert-issue__help"
			>
				{{ getHelpLinkText(issue) }} →
			</a>
		</li>
	</ul>
</template>
