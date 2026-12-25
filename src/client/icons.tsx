/**
 * Inline SVG iconography for the plugin client. No icon-font or runtime package
 * dependency: every glyph is a crisp stroke icon on a 24×24 grid and inherits
 * `currentColor`.
 *
 * Module body only holds pure functions and constants (lazy-CJS safe).
 */

import type { ReactNode } from "react";

export type IconName =
	| "sliders" | "chart" | "list" | "database" | "search" | "refresh" | "download"
	| "upload" | "trash" | "check" | "alert" | "eye" | "eyeOff" | "arrowRight"
	| "chevronDown" | "chevronRight" | "globe" | "key" | "x" | "sparkle" | "clock" | "layers";

/** Path bodies per icon name. */
function glyph(name: IconName): ReactNode {
	switch (name) {
		case "sliders":
			return (
				<>
					<path d="M4 7h10" /><path d="M18 7h2" /><circle cx="16" cy="7" r="2" />
					<path d="M4 17h2" /><path d="M10 17h10" /><circle cx="8" cy="17" r="2" />
				</>
			);
		case "chart":
			return (
				<>
					<path d="M4 4v15a1 1 0 0 0 1 1h15" />
					<path d="M8 15l3-4 3 2 5-6" />
					<circle cx="8" cy="15" r="1" /><circle cx="11" cy="11" r="1" /><circle cx="14" cy="13" r="1" />
				</>
			);
		case "list":
			return (
				<>
					<path d="M8 6h12" /><path d="M8 12h12" /><path d="M8 18h12" />
					<circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" />
				</>
			);
		case "database":
			return (
				<>
					<ellipse cx="12" cy="5.5" rx="7.5" ry="3" />
					<path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13" />
					<path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" />
				</>
			);
		case "search":
			return (
				<>
					<circle cx="10.5" cy="10.5" r="6.5" />
					<path d="M15.5 15.5 21 21" />
				</>
			);
		case "refresh":
			return (
				<>
					<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 3v5h5" />
					<path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 21v-5h-5" />
				</>
			);
		case "download":
			return (
				<>
					<path d="M12 3v12" /><path d="m7 10 5 5 5-5" />
					<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
				</>
			);
		case "upload":
			return (
				<>
					<path d="M12 16V4" /><path d="m7 9 5-5 5 5" />
					<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
				</>
			);
		case "trash":
			return (
				<>
					<path d="M4 7h16" /><path d="M9 7V4h6v3" />
					<path d="M6 7l1 13h10l1-13" /><path d="M10 11v5" /><path d="M14 11v5" />
				</>
			);
		case "check":
			return <path d="m5 12 4.5 4.5L19 7" />;
		case "alert":
			return (
				<>
					<path d="M10.3 4.2 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
					<path d="M12 9v5" /><circle cx="12" cy="17.5" r=".8" />
				</>
			);
		case "eye":
			return (
				<>
					<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
					<circle cx="12" cy="12" r="3" />
				</>
			);
		case "eyeOff":
			return (
				<>
					<path d="M3 3l18 18" />
					<path d="M10.6 5.7c.46-.12.93-.2 1.4-.2 6 0 9.5 6.5 9.5 6.5a17.5 17.5 0 0 1-3.2 3.8M6.6 6.9A17.4 17.4 0 0 0 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.44 4.5-1.1" />
					<path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
				</>
			);
		case "arrowRight":
			return <><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></>;
		case "chevronDown":
			return <path d="m6 9 6 6 6-6" />;
		case "chevronRight":
			return <path d="m9 6 6 6-6 6" />;
		case "globe":
			return (
				<>
					<circle cx="12" cy="12" r="8.5" />
					<ellipse cx="12" cy="12" rx="3.8" ry="8.5" />
					<path d="M3.5 12h17" /><path d="M4.8 7.5h14.4" /><path d="M4.8 16.5h14.4" />
				</>
			);
		case "key":
			return (
				<>
					<circle cx="8" cy="15" r="4.5" />
					<path d="m11.5 11.5 8-8" /><path d="M17 6l2 2" /><path d="M14 9l2 2" />
				</>
			);
		case "x":
			return <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>;
		case "sparkle":
			return <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" />;
		case "clock":
			return <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>;
		case "layers":
			return (
				<>
					<path d="m12 3 9 5-9 5-9-5 9-5Z" />
					<path d="m3 12.5 9 5 9-5" /><path d="m3 17 9 5 9-5" />
				</>
			);
	}
}

/** Small inline icon. */
export function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.7}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			className={className}
		>
			{glyph(name)}
		</svg>
	);
}

/**
 * Sidebar panel icon (`sidebar.panellist`): monochrome 16-grid version of the
 * plugin artwork (globe seen through a magnifier). The host colors it with
 * `currentColor` for resting / hover / active states.
 */
export function PanelIcon({ size = 16, active }: { size?: number; active?: boolean }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
			style={{ opacity: active === false ? 0.88 : 1 }}
		>
			<g strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
				<circle cx="7" cy="7" r="4.4" />
				<ellipse cx="7" cy="7" rx="1.9" ry="4.4" />
				<path d="M2.6 7H11.4" />
				<path d="M3.3 4.9Q7 4.5 10.7 4.9" />
				<path d="M3.3 9.1Q7 9.5 10.7 9.1" />
			</g>
			<path d="M10.2 10.2 13.8 13.8" strokeWidth="1.8" strokeLinecap="round" />
		</svg>
	);
}

/** Plugin brand artwork, identical geometry to root `icon.svg`. */
export function PluginMark({ size = 32 }: { size?: number }) {
	return (
		<svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
			<defs>
				<linearGradient id="dwsd-brand-globe" x1="15.4" y1="6.4" x2="15.4" y2="24" gradientUnits="userSpaceOnUse">
					<stop stopColor="#7AA0FF" />
					<stop offset="1" stopColor="#5279F4" />
				</linearGradient>
			</defs>
			<g transform="translate(18 18) scale(1.1) translate(-18.75 -18.65)">
				<g stroke="url(#dwsd-brand-globe)" strokeLinecap="round" strokeLinejoin="round">
					<circle cx="15.4" cy="15.2" r="8.8" strokeWidth="2" />
					<ellipse cx="15.4" cy="15.2" rx="3.9" ry="8.8" strokeWidth="1.6" />
					<path d="M6.6 15.2H24.2" strokeWidth="1.6" />
					<path d="M7.7 11.1Q15.4 10.45 23.1 11.1" strokeWidth="1.6" />
					<path d="M7.7 19.3Q15.4 19.95 23.1 19.3" strokeWidth="1.6" />
				</g>
				<path d="M23.1 22.9 29.2 29" stroke="#5279F4" strokeWidth="3.4" strokeLinecap="round" />
			</g>
		</svg>
	);
}

/** Brand-tinted monogram colors for vendor cards (readable in both light and dark themes). */
const VENDOR_HUES: Readonly<Record<string, string>> = {
	deepseek: "#4d6bfe",
	kimi: "#6366f1",
	zhipu: "#2563eb",
	qwen: "#7c3aed",
	openai: "#10a37f",
	anthropic: "#d97757",
	openrouter: "#64748b",
	minimax: "#ea580c",
	custom: "#5279f4"
};

const VENDOR_MONOGRAMS: Readonly<Record<string, string>> = {
	deepseek: "DS",
	kimi: "K",
	zhipu: "Z",
	qwen: "Q",
	openai: "AI",
	anthropic: "An",
	openrouter: "OR",
	minimax: "M",
	custom: "⌘"
};

/** Vendor monogram badge shown on vendor cards and the active-source card. */
export function VendorBadge({ vendor, size = 30 }: { vendor: string; size?: number }) {
	const color = VENDOR_HUES[vendor] ?? "#5279f4";
	const text = VENDOR_MONOGRAMS[vendor] ?? vendor.slice(0, 2).toUpperCase();
	return (
		<span
			className="dwsd-vendorBadge"
			aria-hidden="true"
			style={{
				width: size,
				height: size,
				color,
				background: `color-mix(in srgb, ${color} 12%, transparent)`,
				borderColor: `color-mix(in srgb, ${color} 24%, transparent)`
			}}
		>
			{text}
		</span>
	);
}
