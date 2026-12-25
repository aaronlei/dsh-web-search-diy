/**
 * Cross-surface navigation for the plugin's own screens.
 *
 * The Plugins-page card (`plugins.bundle.config`) and the left sidebar panel
 * (`main` keyed by the package id) are separate React trees. Clicking a shortcut
 * on the card asks `layout.selectPanel(ID)` to open the panel and hands over the
 * destination through this tiny module-level channel: consumed on mount, or
 * pushed to a mounted workspace via its listeners.
 *
 * Module body only initializes closures and primitives (lazy-CJS safe).
 */

import type { WorkspaceView } from "./types.ts";

type Listener = (view: WorkspaceView) => void;

let pendingView: WorkspaceView | null = null;
let lastView: WorkspaceView = "config";
const listeners = new Set<Listener>();

/** Remember a view as the last visited one inside this browser session. */
export function rememberWorkspaceView(view: WorkspaceView): void {
	lastView = view;
}

/** Initial view for a freshly mounted workspace when nothing was explicitly requested. */
export function initialWorkspaceView(): WorkspaceView {
	return lastView;
}

/** Ask the workspace to show `view` (used by card shortcuts and tests). */
export function requestWorkspaceView(view: WorkspaceView): void {
	pendingView = view;
	lastView = view;
	for (const listener of [...listeners]) listener(view);
}

/** Consume a pending external navigation request, if any. */
export function consumeWorkspaceRequest(): WorkspaceView | null {
	const value = pendingView;
	pendingView = null;
	return value;
}

/** Subscribe a mounted workspace to external view requests. */
export function subscribeWorkspaceRequests(listener: Listener): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
