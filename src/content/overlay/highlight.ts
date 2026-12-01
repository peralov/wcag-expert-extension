export interface Highlighter {
    highlight(el: Element): void;
    clear(): void;
    destroy(): void;
}

export function createHighlighter(): Highlighter {
	let box: HTMLDivElement | null = null;
	let currentElement: Element | null = null;

	function getOrCreateBox(): HTMLDivElement {
		if (box && box.isConnected) {
			return box;
		}

		box = document.createElement('div');
		box.className = 'wcag-expert-highlight-box';
		document.documentElement.appendChild(box);
		return box;
	}

	// Minimum size for zero-dimension elements
	const MIN_SIZE = 24;

	function adjustRect(rect: DOMRect): { top: number; left: number; width: number; height: number } {
		const adjusted = {
			top: rect.top,
			left: rect.left,
			width: Math.max(rect.width, MIN_SIZE),
			height: Math.max(rect.height, MIN_SIZE),
		};

		// Center the indicator if we expanded it
		if (rect.width === 0) {
			adjusted.left = rect.left - MIN_SIZE / 2;
		}
		if (rect.height === 0) {
			adjusted.top = rect.top - MIN_SIZE / 2;
		}

		return adjusted;
	}

	function updatePosition(rect: { top: number; left: number; width: number; height: number }): void {
		const b = getOrCreateBox();
		b.style.setProperty('--wcag-expert-top', `${rect.top}px`);
		b.style.setProperty('--wcag-expert-left', `${rect.left}px`);
		b.style.setProperty('--wcag-expert-width', `${rect.width}px`);
		b.style.setProperty('--wcag-expert-height', `${rect.height}px`);
	}

	function highlight(el: Element): void {
		currentElement = el;
		const rect = el.getBoundingClientRect();
		updatePosition(adjustRect(rect));
		getOrCreateBox().classList.add('wcag-expert-highlight-box--visible');
	}

	function clear(): void {
		currentElement = null;
		if (box) {
			box.classList.remove('wcag-expert-highlight-box--visible');
		}
	}

	function destroy(): void {
		clear();
		if (box && box.isConnected) {
			box.remove();
		}
		box = null;
	}

	// Update position on scroll/resize
	const updateHandler = () => {
		if (currentElement) {
			const rect = currentElement.getBoundingClientRect();
			updatePosition(adjustRect(rect));
		}
	};

	window.addEventListener('scroll', updateHandler, { passive: true });
	window.addEventListener('resize', updateHandler, { passive: true });

	return {
		highlight,
		clear,
		destroy() {
			window.removeEventListener('scroll', updateHandler);
			window.removeEventListener('resize', updateHandler);
			destroy();
		},
	};
}

