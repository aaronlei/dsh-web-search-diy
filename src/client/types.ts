/**
 * Types shared by the client half: staged draft values and the props of every
 * field control. Wire shapes live in `../contract.ts`.
 */
import type { CatalogSnapshotEntry, ConfigSnapshot } from "../contract.ts";

/** One staged field value. */
export type Primitive = string | boolean;
/** One target's staged bucket. */
export type TargetDraft = Record<string, Primitive>;
/** One catalog entry as served by GET /config; the wire shape lives in `../contract.ts`. */
export type CatalogEntry = CatalogSnapshotEntry;
/** The GET /config payload; the wire shape lives in `../contract.ts`. */
export type Snapshot = ConfigSnapshot;
/** Props shared by every input-shaped field. */
export interface ValueFieldProps {
	id: string;
	label: string;
	hint: string;
	text: string;
	placeholder?: string;
	numeric?: boolean;
	invalid?: boolean;
	invalidLabel?: string;
	disabled?: boolean;
	onEdit: (text: string) => void;
}
/** Props of one enumerated-choice field. */
export interface ChoiceFieldProps {
	id: string;
	label: string;
	hint: string;
	value: string;
	options: readonly { value: string; label: string; disabled?: boolean }[];
	disabled?: boolean;
	onEdit: (value: string) => void;
}
/** Props of a one-shot action picker. */
export interface SelectFieldProps {
	id: string;
	label: string;
	hint: string;
	value: string;
	placeholder: string;
	options: readonly { value: string; label: string }[];
	onChange: (value: string) => void;
}
/** Props of a text field with a suggestion list (free input allowed). */
export interface ComboFieldProps {
	id: string;
	label: string;
	hint: string;
	text: string;
	options: readonly string[];
	placeholder?: string;
	invalid?: boolean;
	invalidLabel?: string;
	onEdit: (text: string) => void;
}
/** Props of the boolean switch field. */
export interface SwitchFieldProps {
	id: string;
	label: string;
	hint: string;
	checked: boolean;
	disabled?: boolean;
	onEdit: (checked: boolean) => void;
}
/** Props of the write-only credential field. */
export interface SecretFieldProps {
	id: string;
	label: string;
	hint: string;
	text: string;
	configured: boolean;
	stateLabel: string;
	disabled?: boolean;
	onEdit: (text: string) => void;
}
/** The four top-level destinations of the workspace (sidebar panel and inner nav). */
export type WorkspaceView = "config" | "overview" | "records" | "data";
/** What the slot owner hands one view. */
export interface SlotProps {
	t: (key: string) => string;
	/** `plugins.bundle.config` view discriminator (`summary` or `page`); absent on `main`. */
	view?: string;
	/** `sidebar.panellist` icon requested edge length. */
	size?: number;
	/** `sidebar.panellist` active state, forwarded to the icon. */
	active?: boolean;
}
/** Options for a list slot (`id`) or a keyed slot (`key`) registration. */
export interface SlotRegistration {
	name: string;
	key?: string;
	id?: string;
	order?: number;
	locale?: string;
	label?: () => string;
}
/** The slice of the plugin context this client touches. */
export interface PluginContext {
	effect(fn: () => void | (() => void), label: string): void;
	locale: {
		register(ns: string, dictionaries: Readonly<Record<string, Record<string, string>>>): (() => void) | void;
		bind(ns: string): (key: string) => string;
	};
	slots: {
		inject(name: string, fn: () => void | (() => void)): void;
		register(options: SlotRegistration, component: (props: SlotProps) => unknown): (() => void) | void;
	};
	/**
	 * Cordis service lookup without an `inject` declaration. Direct property access
	 * (`ctx.layout`) throws under the host's loader context when `layout` is not listed
	 * in `inject`, whereas `ctx.get("layout")` returns the service or `undefined`.
	 */
	get?(name: string): unknown;
	/** Optional direct property; resolved via `ctx.get` in practice (see above). */
	layout?: {
		selectPanel?: (id: string) => void;
	};
}
