import { createHighlighter, type Highlighter } from './highlight';

export interface InspectMode {
    start(callback: (el: Element) => void): void;
    stop(): void;
    isActive(): boolean;
}

export function createInspectMode(): InspectMode {
	let active = false;
	let hoverHighlighter: Highlighter | null = null;
	let selectionCallback: ((el: Element) => void) | null = null;

	function handleMouseMove(e: MouseEvent): void {
		if (!active || !hoverHighlighter) return;

		const target = e.target as Element | null;
		if (target && !isWcagExpertElement(target)) {
			hoverHighlighter.highlight(target);
		}
	}

	function handleClick(e: MouseEvent): void {
		if (!active) return;

		e.preventDefault();
		e.stopPropagation();
		e.stopImmediatePropagation();

		const target = e.target as Element | null;
		if (target && !isWcagExpertElement(target) && selectionCallback) {
			selectionCallback(target);
		}

		stop();
	}

	function handleKeyDown(e: KeyboardEvent): void {
		if (!active) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			stop();
		}
	}

	function isWcagExpertElement(el: Element): boolean {
		// Don't allow selecting WCAG Expert's own UI elements
		return (
			el.closest('#wcag-expert-root') !== null ||
            el.closest('.wcag-expert-highlight-box') !== null
		);
	}

	function start(callback: (el: Element) => void): void {
		if (active) return;

		active = true;
		selectionCallback = callback;
		hoverHighlighter = createHighlighter();

		// Use capture phase to intercept events before the page
		document.addEventListener('mousemove', handleMouseMove, { capture: true });
		document.addEventListener('click', handleClick, { capture: true });
		document.addEventListener('keydown', handleKeyDown, { capture: true });

		// Add inspecting class to body for cursor styling
		document.body.classList.add('wcag-expert-is-inspecting');
	}

	function stop(): void {
		if (!active) return;

		active = false;
		selectionCallback = null;

		document.removeEventListener('mousemove', handleMouseMove, { capture: true });
		document.removeEventListener('click', handleClick, { capture: true });
		document.removeEventListener('keydown', handleKeyDown, { capture: true });

		if (hoverHighlighter) {
			hoverHighlighter.destroy();
			hoverHighlighter = null;
		}

		document.body.classList.remove('wcag-expert-is-inspecting');
	}

	function isActive(): boolean {
		return active;
	}

	return {
		start,
		stop,
		isActive,
	};
}

