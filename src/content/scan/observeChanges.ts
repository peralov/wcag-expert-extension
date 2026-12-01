export interface PageObserver {
	disconnect(): void;
}

export function observePageChanges(onChanged: (url: string) => void): PageObserver {
	let lastUrl = window.location.href;

	// Store original history methods
	const originalPushState = history.pushState.bind(history);
	const originalReplaceState = history.replaceState.bind(history);

	function checkUrl(): void {
		const currentUrl = window.location.href;
		if (currentUrl !== lastUrl) {
			lastUrl = currentUrl;
			onChanged(currentUrl);
		}
	}

	// Override history.pushState
	history.pushState = function (...args) {
		const result = originalPushState(...args);
		checkUrl();
		return result;
	};

	// Override history.replaceState
	history.replaceState = function (...args) {
		const result = originalReplaceState(...args);
		checkUrl();
		return result;
	};

	// Listen for popstate (back/forward navigation)
	function handlePopState(): void {
		checkUrl();
	}
	window.addEventListener('popstate', handlePopState);

	// MutationObserver for SPA frameworks that might update URL
	const observer = new MutationObserver(() => {
		checkUrl();
	});

	observer.observe(document.documentElement, {
		childList: true,
		subtree: true,
	});

	function disconnect(): void {
		// Restore original methods
		history.pushState = originalPushState;
		history.replaceState = originalReplaceState;

		// Remove event listener
		window.removeEventListener('popstate', handlePopState);

		// Disconnect observer
		observer.disconnect();
	}

	return {
		disconnect,
	};
}

