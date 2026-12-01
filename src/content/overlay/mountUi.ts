import type { DockPosition } from '@/ui/types';

export interface UiOverlay {
    setPosition(position: DockPosition): void;
    unmount(): void;
}

const DOCK_WIDTH = 360;
const DOCK_HEIGHT_VH = 40;
const DOCK_MIN_HEIGHT = 280;

export function mountUiOverlay(tabId: number, position: DockPosition): UiOverlay {
	// Create root container
	const root = document.createElement('div');
	root.id = 'wcag-expert-root';
	root.className = `wcag-expert-root wcag-expert-root--${position}`;

	// Create iframe
	const iframe = document.createElement('iframe');
	iframe.id = 'wcag-expert-frame';
	iframe.className = 'wcag-expert-frame';
	iframe.src = chrome.runtime.getURL(`ui/index.html?tabId=${tabId}`);

	// Allow iframe to be visible and interactive
	iframe.setAttribute('allowtransparency', 'true');

	root.appendChild(iframe);
	document.documentElement.appendChild(root);

	// Add viewport adjustment class to html element
	applyViewportShift(position);

	function setPosition(newPosition: DockPosition): void {
		root.classList.remove('wcag-expert-root--right', 'wcag-expert-root--bottom');
		root.classList.add(`wcag-expert-root--${newPosition}`);
		applyViewportShift(newPosition);
	}

	function unmount(): void {
		if (root.isConnected) {
			root.remove();
		}
		removeViewportShift();
	}

	return {
		setPosition,
		unmount,
	};
}

function applyViewportShift(position: DockPosition): void {
	const html = document.documentElement;

	// Remove existing shift classes
	html.classList.remove('wcag-expert-viewport--right', 'wcag-expert-viewport--bottom');

	// Apply CSS custom properties for dynamic sizing
	if (position === 'right') {
		html.style.setProperty('--wcag-expert-dock-width', `${DOCK_WIDTH}px`);
		html.classList.add('wcag-expert-viewport--right');
	} else {
		// Use CSS max() for responsive height that respects minimum
		html.style.setProperty('--wcag-expert-dock-height', `max(${DOCK_HEIGHT_VH}vh, ${DOCK_MIN_HEIGHT}px)`);
		html.classList.add('wcag-expert-viewport--bottom');
	}
}

function removeViewportShift(): void {
	const html = document.documentElement;
	html.classList.remove('wcag-expert-viewport--right', 'wcag-expert-viewport--bottom');
	html.style.removeProperty('--wcag-expert-dock-width');
	html.style.removeProperty('--wcag-expert-dock-height');
}

