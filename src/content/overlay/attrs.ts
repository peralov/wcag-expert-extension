const ATTR_NAME = 'data-wcag-expert-node-id';
let idCounter = 0;

function generateId(): string {
	const timestamp = Date.now().toString(36);
	const random = Math.random().toString(36).substring(2, 6);
	const counter = (idCounter++).toString(36);
	return `n-${timestamp}-${random}-${counter}`;
}

export function ensureNodeId(el: Element): string {
	const existing = el.getAttribute(ATTR_NAME);
	if (existing) {
		return existing;
	}

	const newId = generateId();
	el.setAttribute(ATTR_NAME, newId);
	return newId;
}

export function getByNodeId(nodeId: string): Element | null {
	return document.querySelector(`[${ATTR_NAME}="${nodeId}"]`);
}

export function getNodeId(el: Element): string | null {
	return el.getAttribute(ATTR_NAME);
}

