import axe from 'axe-core';

/**
 * Scan phases for progressive results
 * Optimized: fewer axe.run() calls = less overhead
 */
export type ScanPhaseName =
	| 'quick'      // Native DOM checks (instant)
	| 'wcag'       // All WCAG rules (one scan)
	| 'contrast'   // Color contrast (separate, can be slow)
	| 'complete';  // All done

export interface ScanPhase {
	name: ScanPhaseName;
	label: string;
	tags?: string[];
	rules?: string[];
}

// Optimized phases: combine all WCAG into one scan, contrast separate
const SCAN_PHASES: ScanPhase[] = [
	{
		name: 'wcag',
		label: 'WCAG rules',
		// All A/AA/AAA across WCAG 2.0, 2.1, 2.2 in one scan
		tags: [
			'wcag2a', 'wcag2aa', 'wcag2aaa',
			'wcag21a', 'wcag21aa', 'wcag21aaa',
			'wcag22a', 'wcag22aa', 'wcag22aaa',
		],
	},
	{
		name: 'contrast',
		label: 'Color contrast',
		rules: ['color-contrast'],
	},
];

// WCAG Expert UI elements to exclude from scan
const EXCLUDED_SELECTORS: string[][] = [
	['#wcag-expert-root'],
	['#wcag-expert-frame'],
	['.wcag-expert-highlight-box'],
];

// Rules to always exclude (AAA contrast too strict)
const EXCLUDED_RULES: string[] = [
	'color-contrast-enhanced',
];

// Rules already covered by quick checks - skip in axe to avoid duplicates
const QUICK_CHECK_RULES: string[] = [
	'image-alt',
	'button-name',
	'link-name',
	'label',
	'duplicate-id',
	'duplicate-id-aria',
	'duplicate-id-active',
	'html-has-lang',
	'empty-heading',
	'td-headers-attr',
	'aria-hidden-focus',
	'document-title',
	// New quick checks
	'heading-order',
	'tabindex',
	'frame-title',
	'meta-viewport',
	'no-autoplay-audio',
	'select-name',
	'svg-img-alt',
	'blink',
	'marquee',
	'object-alt',
];

export interface PhaseProgress {
	phase: ScanPhaseName;
	label: string;
	results: axe.AxeResults | null;
	totalPhases: number;
	currentPhase: number;
}

export type ProgressCallback = (progress: PhaseProgress) => void;

/**
 * Run axe-core scan in phases for progressive results
 * Calls onProgress after each phase completes
 */
export async function runAxeScanProgressive(
	onProgress: ProgressCallback
): Promise<axe.AxeResults> {
	console.time('[WCAG Expert] Total axe scan');

	const existingExcludes = EXCLUDED_SELECTORS.filter(
		([selector]) => document.querySelector(selector) !== null
	);

	const allViolations: axe.Result[] = [];
	let totalNodes = 0;

	// Run each phase
	for (let i = 0; i < SCAN_PHASES.length; i++) {
		const phase = SCAN_PHASES[i];
		console.time(`[WCAG Expert] Phase: ${phase.label}`);

		try {
			// Combine excluded rules + quick check rules to avoid duplicates
			const allExcludedRules = [...EXCLUDED_RULES, ...QUICK_CHECK_RULES];

			const runOptions = {
				exclude: existingExcludes,
				rules: Object.fromEntries(
					allExcludedRules.map((rule) => [rule, { enabled: false }])
				),
			} as axe.RunOptions;

			// Configure what to run
			if (phase.tags) {
				runOptions.runOnly = { type: 'tag', values: phase.tags };
			} else if (phase.rules) {
				runOptions.runOnly = { type: 'rule', values: phase.rules };
			}

			const results = await axe.run(document, runOptions);

			// Collect violations
			allViolations.push(...results.violations);
			totalNodes += results.violations.reduce((sum, v) => sum + v.nodes.length, 0);

			console.timeEnd(`[WCAG Expert] Phase: ${phase.label}`);
			console.log(`[WCAG Expert] ${phase.label}: ${results.violations.length} violations, ${results.violations.reduce((sum, v) => sum + v.nodes.length, 0)} nodes`);

			// Report progress with cumulative results
			const cumulativeResults: axe.AxeResults = {
				...results,
				violations: [...allViolations],
				passes: [],
				incomplete: [],
				inapplicable: [],
			};

			onProgress({
				phase: phase.name,
				label: phase.label,
				results: cumulativeResults,
				totalPhases: SCAN_PHASES.length,
				currentPhase: i + 1,
			});
		} catch (error) {
			console.error(`[WCAG Expert] Error in phase ${phase.label}:`, error);
			console.timeEnd(`[WCAG Expert] Phase: ${phase.label}`);
		}
	}

	console.timeEnd('[WCAG Expert] Total axe scan');
	console.log(`[WCAG Expert] Total: ${allViolations.length} violations, ${totalNodes} nodes`);

	// Return final merged results
	const finalResults: axe.AxeResults = {
		toolOptions: {},
		testEngine: { name: 'axe-core', version: axe.version },
		testRunner: { name: 'WCAG Expert' },
		testEnvironment: {
			userAgent: navigator.userAgent,
			windowWidth: window.innerWidth,
			windowHeight: window.innerHeight,
		},
		url: window.location.href,
		timestamp: new Date().toISOString(),
		violations: allViolations,
		passes: [],
		incomplete: [],
		inapplicable: [],
	};

	// Signal completion
	onProgress({
		phase: 'complete',
		label: 'Complete',
		results: finalResults,
		totalPhases: SCAN_PHASES.length,
		currentPhase: SCAN_PHASES.length,
	});

	return finalResults;
}

/**
 * Legacy function - runs all phases and returns final result
 * Use runAxeScanProgressive for better UX
 */
export async function runAxeScan(): Promise<axe.AxeResults> {
	return new Promise((resolve) => {
		runAxeScanProgressive((progress) => {
			if (progress.phase === 'complete' && progress.results) {
				resolve(progress.results);
			}
		});
	});
}
