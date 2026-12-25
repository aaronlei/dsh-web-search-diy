/**
 * 搜索设置页：搜索方式卡片 → 协议分段 → 厂商卡片网格 → 基础参数两列网格 →
 * 凭据与密钥卡 → 高级参数折叠卡，底部吸底操作栏（测试连接 / 放弃 / 保存）与
 * 富测试结果卡片。
 *
 * 字段与值域完全由 Host 下发的 `catalog`（`fields` / `specs` / `defaults` / `templates`）
 * 驱动；`buildConfigPatch` 仍是保存时的权威校验。
 */

import * as react from "react";
import type { Protocol, Shape } from "../catalog.ts";
import type { FieldSpecWire } from "../contract.ts";
import type { CatalogEntry, Primitive, Snapshot, TargetDraft } from "./types.ts";
import { CONFIG_URL, CREDENTIAL_STATUS_URL, TEST_URL } from "./consts.ts";
import {
	ADVANCED,
	CHAT_VARIANT_FIELDS,
	CHAT_VARIANT_ONLY,
	chainOf,
	CUSTOM_SEARCH_ENGINES,
	credentialRefsFor,
	allCredentialRefs,
	SUGGESTED_TOOL_TYPES
} from "./field-meta.ts";
import { defaultText, fillFromTemplate, seedFromTemplate, stagedValue, toDraft, wireValue } from "./draft.ts";
import { PROTOCOLS, protocolLabel, supportLabel, vendorLabel } from "./labels.ts";
import { ChoiceField, ComboField, SecretField, SelectField, SwitchField, ValueField } from "./fields.tsx";
import { getJson, postJson } from "./http.ts";
import { Icon, VendorBadge } from "./icons.tsx";

/** DOM id prefix for every control the page renders. */
const ID_PREFIX = "plugin-config-web-search-diy-";

/** Target id reduced to a DOM-safe slug. */
const slugOf = (targetId: string): string => targetId.replace(/[^a-z0-9]+/gu, "-");

/** Staged-draft equality that ignores key order but compares every value. */
function sameDraft(left: TargetDraft, right: TargetDraft): boolean {
	const keys = Object.keys(left);
	if (keys.length !== Object.keys(right).length) return false;
	return keys.every((key) => right[key] === left[key]);
}

/** The host's credential-reference grammar; the host re-checks it on save. */
const REF_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/u;

/** Long-form fields that deserve a full-width row in the two-column form grid. */
const WIDE_FIELDS = new Set([
	"baseURL", "searchPrompt", "allowedDomains", "blockedDomains", "excludedDomains",
	"searchDomainFilter", "assignedSiteList", "searchExtension", "xSearch"
]);

/** Whether one staged value violates the spec the host projected for its field. */
function specInvalid(spec: FieldSpecWire | undefined, value: Primitive): boolean {
	if (spec === void 0) return false;
	const text = typeof value === "string" ? value : "";
	/** A blank entry is the host's "clear this key" signal, never an error. */
	if (text.length === 0) return false;
	switch (spec.kind) {
		case "positiveInt": {
			if (!/^\d+$/u.test(text)) return true;
			const numeric = Number(text);
			return numeric < 1 || (spec.max !== void 0 && numeric > spec.max);
		}
		case "refName":
			return !REF_NAME.test(text);
		case "json": {
			try {
				const parsed: unknown = JSON.parse(text);
				return typeof parsed !== "object" || parsed === null || Array.isArray(parsed);
			} catch {
				return true;
			}
		}
		default:
			return false;
	}
}

/** Rich test-connection outcome rendered above the sticky action bar. */
interface TestOutcome {
	readonly ok: boolean;
	readonly warn: boolean;
	readonly summary: string;
	readonly preview?: string;
	readonly targetId: string;
}

/** ConfigPage props: copy lookup plus optional cross-navigation hooks from the shell. */
export interface ConfigPageProps {
	readonly t: (key: string) => string;
	/** Called after a successful save so the shell can refresh its active-source summary. */
	readonly onSaved?: () => void;
	/** Jump to the observability overview from the settings header. */
	readonly onOpenObs?: () => void;
}

/** The full configuration page. */
export function ConfigPage({ t, onSaved, onOpenObs }: ConfigPageProps) {
	const [snapshot, setSnapshot] = react.useState<Snapshot | null>(null);
	const [failed, setFailed] = react.useState<string | null>(null);
	const [saving, setSaving] = react.useState(false);
	const [apiKey, setApiKey] = react.useState("");
	const [testing, setTesting] = react.useState(false);
	const [testResult, setTestResult] = react.useState<TestOutcome | null>(null);
	const [savedNotice, setSavedNotice] = react.useState(false);
	/** 加载前占位：与 Host 默认 target（DeepSeek 纯工具搜索）一致，GET 返回后以服务端选择为准。 */
	const [shape, setShape] = react.useState<Shape>("standalone");
	const [vendor, setVendor] = react.useState("deepseek");
	const [protocol, setProtocol] = react.useState<Protocol>("search");
	const [drafts, setDrafts] = react.useState<Record<string, TargetDraft>>({});
	const [baseline, setBaseline] = react.useState<Record<string, TargetDraft>>({});
	/** 模板是一次性填充动作：`lastTemplate` 只用于 placeholder 提示，不进入配置。 */
	const [lastTemplate, setLastTemplate] = react.useState<string | null>(null);
	/** 已保存过配置时，切模板先要求确认，避免静默覆盖。 */
	const [pendingTemplate, setPendingTemplate] = react.useState<{ id: string; label: string } | null>(null);
	/** 凭据探测：引用名 → 是否已配置；`probeNonce` 在保存后递增以重新探测。 */
	const [probeMap, setProbeMap] = react.useState<Record<string, boolean> | null>(null);
	const [probeNonce, setProbeNonce] = react.useState(0);
	/** Aborts an in-flight snapshot request when the page unmounts or a reload supersedes it. */
	const loadAbort = react.useRef<AbortController | null>(null);
	const savedTimer = react.useRef<ReturnType<typeof setTimeout> | null>(null);

	/** Load the host snapshot and stage every saved target. */
	const load = react.useCallback(async () => {
		loadAbort.current?.abort();
		const controller = new AbortController();
		loadAbort.current = controller;
		try {
			const data = await getJson<Snapshot>(CONFIG_URL, controller.signal);
			const staged: Record<string, TargetDraft> = {};
			for (const [id, bucket] of Object.entries(data.targets ?? {})) staged[id] = toDraft(bucket);
			const selection = data.selection ?? { vendor: "deepseek", protocol: "search" as Protocol };
			const entry = (data.catalog ?? []).find((item) => item.vendor === selection.vendor && item.protocol === selection.protocol);
			/** 已保存选择指向自定义 target 但没有桶时，用首个模板补上草稿，避免模板看起来已选中却全是空值。 */
			if (entry?.support === "custom" && staged[entry.id] === void 0) {
				const seed = seedFromTemplate(entry);
				if (Object.keys(seed).length > 0) staged[entry.id] = seed;
			}
			setSnapshot(data);
			setBaseline(staged);
			setDrafts(staged);
			setVendor(selection.vendor);
			setProtocol(selection.protocol);
			setShape(entry?.kind ?? (selection.protocol === "search" ? "standalone" : "in-protocol"));
			setLastTemplate(null);
			setPendingTemplate(null);
			setFailed(null);
			setTestResult(null);
			setProbeNonce((value) => value + 1);
		} catch {
			/** An abort is a superseded/unmounted load, not a failure worth showing. */
			if (controller.signal.aborted) return;
			setFailed(t("loadFailed"));
		}
	}, [t]);

	react.useEffect(() => {
		void load();
		/** Drop the in-flight request when unmounting; its setState would be pointless. */
		return () => { loadAbort.current?.abort(); };
	}, [load]);

	react.useEffect(() => () => {
		if (savedTimer.current !== null) clearTimeout(savedTimer.current);
	}, []);

	const catalog = snapshot?.catalog ?? [];
	const currentId = `${vendor}/${protocol}`;
	const entry = catalog.find((item) => item.id === currentId);
	const customCredential = vendor === "custom";

	/** Effective credential chain for the current draft: explicit ref name, else the catalog default chain. */
	const effectiveChain = react.useMemo<readonly string[]>(() => {
		const raw = draftRawEnv(drafts[currentId]);
		if (typeof raw === "string" && raw.trim().length > 0) return [raw.trim()];
		const defaults = entry !== void 0 ? chainOf(entry) : [];
		if (defaults.length > 0) return defaults;
		return vendor.length > 0 ? credentialRefsFor(catalog, vendor).slice(0, 1) : [];
	}, [drafts, currentId, entry, vendor, catalog]);
	const probeKey = effectiveChain.join(",");

	/** Debounced probe of the effective credential chain via the host (never exposes key values). */
	react.useEffect(() => {
		if (probeKey.length === 0) {
			setProbeMap(null);
			return;
		}
		const refs = probeKey.split(",");
		const controller = new AbortController();
		const timer = setTimeout(() => {
			void postJson<{ configured?: Record<string, boolean> }>(CREDENTIAL_STATUS_URL, { refs })
				.then((body) => {
					if (!controller.signal.aborted && body.configured !== undefined) setProbeMap(body.configured);
				}, () => {
					/** Older hosts without the probe endpoint fall back to the snapshot's per-vendor state. */
					if (!controller.signal.aborted) setProbeMap(null);
				});
		}, 180);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [probeKey, probeNonce]);

	if (snapshot === null) {
		return (
			<div className="dwsd-stateBox">
				{failed !== null ? <p className="dwsd-failed" role="alert">{failed}</p> : <p className="dwsd-status">{t("loading")}</p>}
				{failed !== null ? <button type="button" className="dwsd-btn" onClick={() => { void load(); }}>{t("obsRetry")}</button> : null}
			</div>
		);
	}

	const shapeProtocols = PROTOCOLS.filter((value) => catalog.some((item) => item.kind === shape && item.protocol === value));
	const vendorEntries = catalog.filter((item) => item.kind === shape && item.protocol === protocol && item.support !== "unsupported");
	/** 折叠区只列当前形态下不可用的组合：内置协议与纯工具的原因分开呈现。 */
	const unsupportedEntries = catalog.filter((item) => item.support === "unsupported" && item.kind === shape);
	const currentSlug = slugOf(currentId);
	const savedDraft = baseline[currentId] ?? {};
	const draft = drafts[currentId] ?? savedDraft;
	/** 选择本身也是待保存状态：切换厂商/协议后即使字段没改，也要能保存这次选择。 */
	const selectionChanged = vendor !== snapshot.selection.vendor || protocol !== snapshot.selection.protocol;
	const dirty = selectionChanged || !sameDraft(draft, savedDraft) || apiKey.length > 0;
	const savedSelectionId = `${snapshot.selection.vendor}/${snapshot.selection.protocol}`;
	const savedSelectionEntry = catalog.find((item) => item.id === savedSelectionId);
	const savedSelectionLabel = savedSelectionEntry !== void 0
		? `${vendorLabel(t, savedSelectionEntry.vendor)} · ${protocolLabel(t, savedSelectionEntry.protocol)}`
		: savedSelectionId;

	const fallbackConfigured = snapshot.credentials?.[vendor] ?? snapshot.keyConfigured;
	const chainProbed = effectiveChain.length > 0 && probeMap !== null && effectiveChain.every((ref) => ref in probeMap);
	const credentialConfigured = chainProbed
		? effectiveChain.some((ref) => probeMap?.[ref] === true)
		: customCredential ? false : fallbackConfigured;
	const credentialLabel = effectiveChain.length === 0
		? t("apiKeyByReference")
		: chainProbed || !customCredential
			? (credentialConfigured ? t("apiKeySet") : t("apiKeyUnset"))
			: t("apiKeyByReference");
	const chainText = effectiveChain.length > 0 ? effectiveChain.join(" → ") : t("apiKeyByReference");

	/** Switch shape, landing on that shape's default target when the host declares one. */
	const chooseShape = (next: Shape): void => {
		setShape(next);
		setApiKey("");
		setTestResult(null);
		setSavedNotice(false);
		/** 模板提示只针对当前 target；切换后清空，避免 placeholder 误导。 */
		setLastTemplate(null);
		setPendingTemplate(null);
		/** 形态默认落点由 Host 下发：纯工具 → DeepSeek 纯搜索，协议内置 → DeepSeek Anthropic Messages。 */
		const shapeDefaultId = snapshot.shapeDefaults?.[next];
		const shapeDefault = catalog.find((item) => item.id === shapeDefaultId && item.support !== "unsupported");
		if (shapeDefault !== void 0) {
			setProtocol(shapeDefault.protocol);
			setVendor(shapeDefault.vendor);
			return;
		}
		const protocols = PROTOCOLS.filter((value) => catalog.some((item) => item.kind === next && item.protocol === value));
		const keep = protocols.includes(protocol) ? protocol : protocols[0];
		if (keep === void 0) return;
		setProtocol(keep);
		if (catalog.some((item) => item.vendor === vendor && item.protocol === keep && item.kind === next)) return;
		const fallback = catalog.find((item) => item.kind === next && item.protocol === keep && item.support === "full")
			?? catalog.find((item) => item.kind === next && item.protocol === keep && item.support !== "unsupported");
		if (fallback !== void 0) setVendor(fallback.vendor);
	};

	/** Switch protocol, moving to a vendor that supports it when needed. */
	const chooseProtocol = (next: Protocol): void => {
		setProtocol(next);
		setApiKey("");
		setTestResult(null);
		setSavedNotice(false);
		setLastTemplate(null);
		setPendingTemplate(null);
		if (catalog.some((item) => item.vendor === vendor && item.protocol === next)) return;
		const fallback = catalog.find((item) => item.kind === shape && item.protocol === next && item.support === "full")
			?? catalog.find((item) => item.kind === shape && item.protocol === next && item.support !== "unsupported");
		if (fallback !== void 0) setVendor(fallback.vendor);
	};

	/** Choose a vendor card under the current shape & protocol. */
	const chooseVendor = (nextVendor: string): void => {
		const nextId = `${nextVendor}/${protocol}`;
		const next = catalog.find((item) => item.id === nextId);
		setVendor(nextVendor);
		setApiKey("");
		setTestResult(null);
		setSavedNotice(false);
		setLastTemplate(null);
		setPendingTemplate(null);
		setDrafts((current) => current[nextId] !== void 0 ? current : { ...current, [nextId]: seededDraft(next) });
	};

	/** Switch back to the currently active selection without losing other staged buckets. */
	const returnToActive = (): void => {
		setVendor(snapshot.selection.vendor);
		setProtocol(snapshot.selection.protocol);
		setShape(snapshot.selection.protocol === "search" ? "standalone" : "in-protocol");
		setApiKey("");
		setTestResult(null);
		setSavedNotice(false);
		setLastTemplate(null);
		setPendingTemplate(null);
	};

	/** Seed a custom target's draft from its first template when nothing is saved yet. */
	const seededDraft = (next: CatalogEntry | undefined): TargetDraft =>
		next === void 0 || Object.keys(baseline[next.id] ?? {}).length > 0 ? {} : seedFromTemplate(next);

	/** Stage one field on the current target. */
	const edit = (key: string, value: Primitive): void => {
		setSavedNotice(false);
		/** 切换自定义 Chat 的变体时清掉上一个变体的专属字段，避免保存无用参数。 */
		if (key === "chatVariant" && entry?.support === "custom" && entry.protocol === "chat-completions") {
			const allowed = new Set(CHAT_VARIANT_FIELDS[String(value)] ?? []);
			const next: TargetDraft = {};
			for (const [k, v] of Object.entries(draft)) {
				if (!CHAT_VARIANT_ONLY.has(k) || allowed.has(k)) next[k] = v;
			}
			next[key] = value;
			setDrafts((current) => ({ ...current, [currentId]: next }));
			return;
		}
		setDrafts((current) => ({ ...current, [currentId]: { ...draft, [key]: value } }));
	};

	/** Discard staged edits and return to the saved selection. */
	const discard = (): void => {
		setDrafts((current) => ({ ...current, [currentId]: savedDraft }));
		setApiKey("");
		setTestResult(null);
		setSavedNotice(false);
		setLastTemplate(null);
		setPendingTemplate(null);
		setVendor(snapshot.selection.vendor);
		setProtocol(snapshot.selection.protocol);
		setShape(snapshot.selection.protocol === "search" ? "standalone" : "in-protocol");
		setFailed(null);
	};

	/** The staged draft as the host expects it: blank values cleared, numbers by spec. */
	const stagedPayload = (): Record<string, unknown> => {
		const payload: Record<string, unknown> = { vendor, protocol };
		for (const [key, value] of Object.entries(draft)) payload[key] = wireValue(entry?.specs?.[key], value);
		return payload;
	};

	/** Run one minimal search with the staged draft (and unsaved key if typed); nothing is persisted. */
	const test = async (): Promise<void> => {
		setTesting(true);
		setTestResult(null);
		setFailed(null);
		const payload = stagedPayload();
		if (apiKey.length > 0) payload.apiKey = apiKey;
		const testedTarget = `${vendor}/${protocol}`;
		try {
			const data = await postJson<{ ok?: boolean; sourceCount?: number; sourceQuality?: string; degraded?: boolean; latencyMs?: number; error?: string; contentPreview?: string }>(TEST_URL, payload);
			const ms = data.latencyMs ?? 0;
			if (data.ok === true) {
				const count = data.sourceCount ?? 0;
				/** 0 来源按该组合的预期来源质量分级：设计上不返回、可能未执行、或应检查配置。 */
				const summary = count > 0
					? `${t("testOk")} · ${count} ${t("testSources")} · ${ms}ms`
					: data.sourceQuality === "none"
						? `${t("testOk")} · ${t("testNoSourcesByDesign")} · ${ms}ms`
						: data.sourceQuality === "partial"
							? `${t("testOk")} · ${t("testNoSourcesPartial")} · ${ms}ms`
							: `${t("testOk")} · ${t("testNoSourcesFull")} · ${ms}ms`;
				const warn = count === 0 && data.sourceQuality !== "none";
				setTestResult({
					ok: true,
					warn,
					summary: `${summary}${data.degraded === true ? ` · ${t("testDegraded")}` : ""}`,
					...(typeof data.contentPreview === "string" && data.contentPreview.trim().length > 0 ? { preview: data.contentPreview } : {}),
					targetId: testedTarget
				});
			} else {
				setTestResult({
					ok: false,
					warn: true,
					summary: `${t("testFailed")}${data.error !== void 0 ? `: ${data.error}` : ""}`,
					targetId: testedTarget
				});
			}
		} catch (cause) {
			setTestResult({
				ok: false,
				warn: true,
				summary: `${t("testFailed")}: ${cause instanceof Error ? cause.message : String(cause)}`,
				targetId: testedTarget
			});
		} finally {
			setTesting(false);
		}
	};

	/** Submit the staged draft for the current target. */
	const save = async (): Promise<void> => {
		setSaving(true);
		setFailed(null);
		const payload = stagedPayload();
		if (apiKey.length > 0) payload.apiKey = apiKey;
		try {
			/** 非 2xx 由 postJson 抛服务端错误；2xx 即已保存。 */
			await postJson(CONFIG_URL, payload);
			setApiKey("");
			await load();
			setSavedNotice(true);
			if (savedTimer.current !== null) clearTimeout(savedTimer.current);
			savedTimer.current = setTimeout(() => {
				setSavedNotice(false);
				savedTimer.current = null;
			}, 3000);
			onSaved?.();
		} catch (error) {
			setFailed(error instanceof Error ? error.message : String(error));
		} finally {
			setSaving(false);
		}
	};

	/** Localized field label; falls back to the raw key when untranslated. */
	const labelOf = (key: string): string => {
		const translated = t(`field_${key}`);
		return translated === `field_${key}` ? key : translated;
	};

	/** Apply a custom target's template: rebuild the draft from that template, never leaking the previous one's values. */
	const applyTemplate = (templateId: string): void => {
		const template = entry?.templates?.find((item) => item.id === templateId);
		if (template === void 0) return;
		/** 只填该 target 声明的字段；`template` 本身不进入草稿，保存时也不会提交。 */
		const next = fillFromTemplate(template, entry?.fields ?? []);
		setDrafts((current) => ({ ...current, [currentId]: next }));
		setLastTemplate(template.label);
		setTestResult(null);
		setSavedNotice(false);
	};

	/** 选模板：有已保存配置时先确认，否则直接填充。 */
	const chooseTemplate = (templateId: string): void => {
		const template = entry?.templates?.find((item) => item.id === templateId);
		if (template === void 0) return;
		if (snapshot.targets?.[currentId] !== void 0) {
			setPendingTemplate({ id: template.id, label: template.label });
			return;
		}
		applyTemplate(template.id);
	};

	const confirmTemplate = (): void => {
		if (pendingTemplate === null) return;
		applyTemplate(pendingTemplate.id);
		setPendingTemplate(null);
	};

	/** 重置回该 target 已保存的配置（没有保存过则清空）。 */
	const resetToSaved = (): void => {
		setDrafts((current) => ({ ...current, [currentId]: savedDraft }));
		setLastTemplate(null);
		setPendingTemplate(null);
		setTestResult(null);
		setSavedNotice(false);
	};

	/** Localized error copy for one spec; only the kinds that can be invalid are listed. */
	const invalidLabelOf = (spec: FieldSpecWire | undefined): string => {
		if (spec?.kind === "positiveInt") {
			return spec.max !== void 0
				? t("invalidRange").replace("{max}", String(spec.max))
				: t("invalidPositive");
		}
		if (spec?.kind === "refName") return t("invalidRefName");
		if (spec?.kind === "json") return t("invalidJson");
		return t("invalidPositive");
	};

	/** Whether one staged field currently violates its spec. */
	const invalidOf = (key: string): boolean => specInvalid(entry?.specs?.[key], stagedValue(draft, entry, key));

	/** Render one field by the spec the host declares for it. */
	const renderField = (key: string): react.JSX.Element => {
		const spec = entry?.specs?.[key];
		const value = stagedValue(draft, entry, key);
		const translatedHint = t(`hint_${key}`);
		/** The locale service returns an untranslated key verbatim, so equality means "no hint". */
		const baseHint = entry?.hints[key] ?? (translatedHint === `hint_${key}` ? t("fieldPlaceholder") : translatedHint);
		const hint = key === "model" && entry?.modelLocked === true ? t("modelLockedHint") : baseHint;
		const placeholder = defaultText(entry, key);
		const id = `${ID_PREFIX}${currentSlug}-${key}`;
		const invalid = invalidOf(key);
		const invalidLabel = invalidLabelOf(spec);
		if (key === "apiKeyEnv") {
			/** 只有从未设置过才显示默认；用户清空后保持为空，便于改选或手填。 */
			const raw = draft[key];
			const current = raw === void 0 ? defaultText(entry, key) : String(raw);
			/** 候选从 catalog 派生，避免厂商链在这里再维护一份副本；自定义网关列出全部引用。 */
			const options = entry?.vendor === "custom"
				? allCredentialRefs(catalog)
				: credentialRefsFor(catalog, entry?.vendor ?? "");
			return <ComboField key={key} id={id} label={labelOf(key)} hint={hint} text={current} options={options.length > 0 ? options : allCredentialRefs(catalog)} invalid={invalid} invalidLabel={invalidLabel} onEdit={(next) => { edit(key, next); }} />;
		}
		if (key === "toolType") {
			const raw = draft[key];
			const current = raw === void 0 ? defaultText(entry, key) : String(raw);
			return <ComboField key={key} id={id} label={labelOf(key)} hint={hint} text={current} options={SUGGESTED_TOOL_TYPES} onEdit={(next) => { edit(key, next); }} />;
		}
		if (key === "searchEngine" && entry?.support === "custom") {
			/** 自定义网关的引擎名不统一：候选只做提示，允许自由输入，留空不发送。 */
			const raw = draft[key];
			const current = raw === void 0 ? defaultText(entry, key) : String(raw);
			return <ComboField key={key} id={id} label={labelOf(key)} hint={t("hint_searchEngineCustom")} text={current} options={CUSTOM_SEARCH_ENGINES} onEdit={(next) => { edit(key, next); }} />;
		}
		if (spec?.kind === "boolean") {
			return <SwitchField key={key} id={id} label={labelOf(key)} hint={hint} checked={value === true} onEdit={(checked) => { edit(key, checked); }} />;
		}
		if (spec?.kind === "enum") {
			const options = spec.values.map((option) => {
				const labelKey = `opt_${key}_${option === "" ? "empty" : option}`;
				const label = t(labelKey);
				return { value: option, label: label === labelKey ? (option.length > 0 ? option : "—") : label };
			});
			const current = String(value) === "" ? defaultText(entry, key) : String(value);
			return <ChoiceField key={key} id={id} label={labelOf(key)} hint={hint} value={current} options={options} onEdit={(next) => { edit(key, next); }} />;
		}
		return <ValueField
			key={key}
			id={id}
			label={labelOf(key)}
			hint={hint}
			text={String(value)}
			placeholder={placeholder}
			numeric={spec?.kind === "positiveInt"}
			invalid={invalid}
			invalidLabel={invalidLabel}
			disabled={key === "model" && entry?.modelLocked === true}
			onEdit={(next) => { edit(key, next); }}
		/>;
	};

	const chatVariant = String(stagedValue(draft, entry, "chatVariant") || entry?.defaults.chatVariant || "zhipu");
	const isCustomChat = entry?.support === "custom" && entry.protocol === "chat-completions";
	const variantFields = isCustomChat ? new Set(CHAT_VARIANT_FIELDS[chatVariant] ?? []) : void 0;
	/** `chatVariant` 由模板决定并随配置保存，但不作为用户可选项展示。 */
	const fields = (entry?.fields ?? []).filter((key) => key !== "template" && key !== "chatVariant" && (
		variantFields === void 0 || !CHAT_VARIANT_ONLY.has(key) || variantFields.has(key)
	));
	/** `apiKeyEnv` 与直接写入的 `apiKey` 统一放进「凭据与密钥」卡片，不再散落两处。 */
	const basic = fields.filter((key) => !ADVANCED.has(key) && key !== "apiKeyEnv");
	const advanced = fields.filter((key) => ADVANCED.has(key));
	const advancedConfigured = advanced.filter((key) => draft[key] !== void 0 && draft[key] !== "").length;
	/** A staged value the host would reject: saving it can only fail, so the button waits. */
	const hasInvalid = fields.some((key) => invalidOf(key));

	const wrapGridField = (key: string): react.JSX.Element => (
		<div key={key} className={WIDE_FIELDS.has(key) ? "dwsd-span2" : undefined}>
			{renderField(key)}
		</div>
	);

	return (
		<div className="dwsd-body">
			{currentId !== savedSelectionId ? (
				<div className="dwsd-contextBanner" role="status">
					<span className="dwsd-contextBannerIcon"><Icon name="sparkle" size={15} /></span>
					<p className="dwsd-contextBannerText">
						{t("browsingOther").replace("{active}", savedSelectionLabel)}
					</p>
					<button type="button" className="dwsd-btn dwsd-btnSmall" onClick={returnToActive}>{t("backToActive")}</button>
				</div>
			) : null}

			<section className="dwsd-panel">
				<div className="dwsd-panelHead">
					<div>
						<h3 className="dwsd-panelTitle">{t("shape")}</h3>
						<p className="dwsd-panelDesc">{t("description")}</p>
					</div>
				</div>
				<div className="dwsd-shapeGrid" role="radiogroup" aria-label={t("shape")}>
					{(["in-protocol", "standalone"] as const).map((value) => {
						const selected = shape === value;
						const isActiveShape = (savedSelectionEntry?.kind ?? (snapshot.selection.protocol === "search" ? "standalone" : "in-protocol")) === value;
						return (
							<label key={value} className={selected ? "dwsd-shapeCard dwsd-shapeCardOn" : "dwsd-shapeCard"}>
								<input
									id={`${ID_PREFIX}shape-${value}`}
									className="dwsd-radioNative"
									type="radio"
									name={`${ID_PREFIX}shape`}
									value={value}
									checked={selected}
									onChange={() => { chooseShape(value); }}
								/>
								<span className={selected ? "dwsd-shapeIcon dwsd-shapeIconOn" : "dwsd-shapeIcon"}>
									<Icon name={value === "in-protocol" ? "sparkle" : "globe"} size={20} />
								</span>
								<span className="dwsd-shapeText">
									<span className="dwsd-shapeTitleRow">
										<span className="dwsd-shapeTitle">{value === "in-protocol" ? t("shapeInProtocol") : t("shapeStandalone")}</span>
										{isActiveShape ? <span className="dwsd-tag dwsd-tagBrand">{t("activeBadge")}</span> : null}
									</span>
									<span className="dwsd-shapeDesc">{value === "in-protocol" ? t("shapeInProtocolDesc") : t("shapeStandaloneDesc")}</span>
								</span>
								<span className={selected ? "dwsd-radioDot dwsd-radioDotOn" : "dwsd-radioDot"} aria-hidden="true" />
							</label>
						);
					})}
				</div>
			</section>

			{shapeProtocols.length > 1 ? (
				<section className="dwsd-panel">
					<div className="dwsd-panelHead">
						<div>
							<h3 className="dwsd-panelTitle">{t("protocol")}</h3>
						</div>
					</div>
					<div className="dwsd-segBar" role="radiogroup" aria-label={t("protocol")}>
						{shapeProtocols.map((value) => {
							const selected = protocol === value;
							return (
								<label key={value} className={selected ? "dwsd-segItem dwsd-segItemOn" : "dwsd-segItem"}>
									<input
										id={`${ID_PREFIX}protocol-${value}`}
										className="dwsd-radioNative"
										type="radio"
										name={`${ID_PREFIX}protocol`}
										value={value}
										checked={selected}
										onChange={() => { chooseProtocol(value); }}
									/>
									<span>{protocolLabel(t, value)}</span>
								</label>
							);
						})}
					</div>
				</section>
			) : null}

			<section className="dwsd-panel">
				<div className="dwsd-panelHead">
					<div>
						<h3 className="dwsd-panelTitle">{t("vendor")}</h3>
					</div>
					{entry !== void 0 && entry.docs.startsWith("https://") ? (
						<a className="dwsd-docLink" href={entry.docs} target="_blank" rel="noopener noreferrer">
							{t("docsLink")}
							<Icon name="arrowRight" size={13} />
						</a>
					) : null}
				</div>
				<div className="dwsd-vendorGrid" role="radiogroup" aria-label={t("vendor")}>
					{vendorEntries.map((item) => {
						const selected = vendor === item.vendor;
						const isCurrent = item.id === savedSelectionId;
						const hasSaved = snapshot.targets?.[item.id] !== void 0;
						return (
							<label key={item.id} className={selected ? "dwsd-vendorCard dwsd-vendorCardOn" : "dwsd-vendorCard"}>
								<input
									id={`${ID_PREFIX}vendor-${item.vendor}`}
									className="dwsd-radioNative"
									type="radio"
									name={`${ID_PREFIX}vendor`}
									value={item.vendor}
									checked={selected}
									onChange={() => { chooseVendor(item.vendor); }}
								/>
								<div className="dwsd-vendorTop">
									<VendorBadge vendor={item.vendor} size={32} />
									<div className="dwsd-vendorTags">
										<span className={`dwsd-tag dwsd-tag-${item.support}`}>{supportLabel(t, item.support)}</span>
										{isCurrent ? <span className="dwsd-tag dwsd-tagBrand">{t("activeBadge")}</span> : null}
									</div>
								</div>
								<div className="dwsd-vendorNameRow">
									<span className="dwsd-vendorName">{vendorLabel(t, item.vendor)}</span>
									{hasSaved ? <span className="dwsd-savedDot" title={t("savedTargetBadge")} aria-label={t("savedTargetBadge")} /> : null}
								</div>
								{item.support === "degraded" && item.reason.length > 0
									? <span className="dwsd-vendorReason">{item.reason}</span>
									: <span className="dwsd-vendorMeta">{item.id}</span>}
							</label>
						);
					})}
				</div>
				{unsupportedEntries.length > 0 ? (
					<details className="dwsd-subDetails">
						<summary>{t("unsupportedVendors")} ({unsupportedEntries.length})</summary>
						<div className="dwsd-subDetailsBody">
							{unsupportedEntries.map((item) => (
								<p className="dwsd-notice" key={item.id}>{vendorLabel(t, item.vendor)} · {protocolLabel(t, item.protocol)} — {item.reason}</p>
							))}
						</div>
					</details>
				) : null}
				{entry?.support === "custom" ? (
					<div className="dwsd-callout" role="note">
						<Icon name="alert" size={15} />
						<span>{t("customNotice")}</span>
					</div>
				) : null}
				{entry?.templates !== void 0 ? (
					<div className="dwsd-templateBox">
						<div className="dwsd-templateRow">
							<div className="dwsd-templateSelect">
								<SelectField
									id={`${ID_PREFIX}${currentSlug}-template`}
									label={t("fillFromTemplate")}
									hint={t("templateFillHint")}
									value=""
									placeholder={lastTemplate === null ? t("templatePlaceholder") : t("templateUsed").replace("{name}", lastTemplate)}
									options={entry.templates.map((item) => ({ value: item.id, label: item.label }))}
									onChange={(next) => { chooseTemplate(next); }}
								/>
							</div>
							{snapshot.targets?.[currentId] !== void 0 ? (
								<button type="button" className="dwsd-btn dwsd-discard dwsd-templateReset" onClick={resetToSaved}>{t("resetToSaved")}</button>
							) : null}
						</div>
						{entry.templates.length > 0 ? (
							<div className="dwsd-templateChips">
								{entry.templates.map((item) => (
									<button
										key={item.id}
										type="button"
										className={lastTemplate === item.label ? "dwsd-chip dwsd-chipOn" : "dwsd-chip"}
										onClick={() => { chooseTemplate(item.id); }}
									>
										{item.label}
									</button>
								))}
							</div>
						) : null}
						{pendingTemplate !== null ? (
							<div className="dwsd-confirmBox" role="alert">
								<span className="dwsd-confirmText">{t("templateOverwrite").replace("{name}", pendingTemplate.label)}</span>
								<div className="dwsd-confirmActions">
									<button type="button" className="dwsd-btn dwsd-btnPrimary dwsd-discard" onClick={confirmTemplate}>{t("templateApply")}</button>
									<button type="button" className="dwsd-btn dwsd-discard" onClick={() => { setPendingTemplate(null); }}>{t("templateCancel")}</button>
								</div>
							</div>
						) : null}
					</div>
				) : null}
			</section>

			{entry !== void 0 && entry.support !== "unsupported" && basic.length > 0 ? (
				<section className="dwsd-panel">
					<div className="dwsd-panelHead">
						<div>
							<h3 className="dwsd-panelTitle">{t("basicSection")}</h3>
							<p className="dwsd-panelDesc">{t("basicSectionDesc")}</p>
						</div>
					</div>
					<div className="dwsd-formGrid">
						{basic.map(wrapGridField)}
					</div>
				</section>
			) : null}

			<section className="dwsd-panel">
				<div className="dwsd-panelHead">
					<div className="dwsd-titleWithIcon">
						<span className="dwsd-panelIcon"><Icon name="key" size={16} /></span>
						<div>
							<h3 className="dwsd-panelTitle">{t("credentialSection")}</h3>
							<p className="dwsd-panelDesc">{t("credentialSectionDesc")}</p>
						</div>
					</div>
				</div>
				<div className="dwsd-credGrid">
					{fields.includes("apiKeyEnv") ? renderField("apiKeyEnv") : null}
					<SecretField
						id={`${ID_PREFIX}api-key`}
						label={t("apiKey")}
						hint={t("apiKeyHint")}
						text={apiKey}
						configured={credentialConfigured}
						stateLabel={credentialLabel}
						toggleLabel={t("toggleKeyVisibility")}
						disabled={entry?.support === "unsupported"}
						onEdit={(next) => { setApiKey(next); setSavedNotice(false); }}
					/>
				</div>
				<div className="dwsd-refChainRow">
					<span className="dwsd-refChainLabel">{t("refChainLabel")}:</span>
					<code className="dwsd-refChainValue">{chainText}</code>
					{apiKey.length > 0 ? <span className="dwsd-tag dwsd-tagWarn">{t("testUsesNewKey")}</span> : null}
				</div>
			</section>

			{entry !== void 0 && entry.support !== "unsupported" && advanced.length > 0 ? (
				<details className="dwsd-panel dwsd-advanced">
					<summary className="dwsd-advancedSummary">
						<span className="dwsd-advancedChevron"><Icon name="chevronRight" size={16} /></span>
						<span className="dwsd-advancedTitleWrap">
							<span className="dwsd-panelTitle">{t("advanced")}</span>
							<span className="dwsd-panelDesc">{t("advancedDesc")}</span>
						</span>
						<span className="dwsd-advancedBadges">
							{advancedConfigured > 0 ? (
								<span className="dwsd-tag dwsd-tagBrand">{t("advancedConfigured").replace("{count}", String(advancedConfigured))}</span>
							) : null}
							<span className="dwsd-tag">{t("advancedCount").replace("{count}", String(advanced.length))}</span>
						</span>
					</summary>
					<div className="dwsd-advancedBody">
						<div className="dwsd-formGrid">
							{advanced.map(wrapGridField)}
						</div>
					</div>
				</details>
			) : null}

			<div className="dwsd-bottomDock">
				{testResult !== null ? (
					<div className={`dwsd-testCard ${testResult.ok && !testResult.warn ? "dwsd-testOk" : "dwsd-testWarn"}`} role="status">
						<div className="dwsd-testHead">
							<span className="dwsd-testIcon"><Icon name={testResult.ok && !testResult.warn ? "check" : "alert"} size={16} /></span>
							<span className="dwsd-testSummary">{testResult.summary}</span>
							<code className="dwsd-testTarget">{testResult.targetId}</code>
						</div>
						{testResult.preview !== void 0 ? (
							<pre className="dwsd-testPreview">{testResult.preview}</pre>
						) : null}
					</div>
				) : null}
				{failed !== null ? <p className="dwsd-failed" role="alert">{failed}</p> : null}
				<div className="dwsd-actionBar">
					<div className="dwsd-actionStatus">
						{dirty
							? <span className="dwsd-dirtyPill"><span className="dwsd-dirtyDot" aria-hidden="true" />{t("unsaved")}</span>
							: <span className="dwsd-cleanPill"><Icon name="check" size={13} />{savedNotice ? t("saveSuccess") : t("allSaved")}</span>}
						{hasInvalid ? <span className="dwsd-invalidInline">{t("fixInvalidBeforeSave")}</span> : null}
					</div>
					<div className="dwsd-actionButtons">
						<button
							type="button"
							className="dwsd-btn dwsd-discard"
							disabled={testing || entry?.support === "unsupported" || hasInvalid}
							title={apiKey.length > 0 ? t("testUsesNewKey") : undefined}
							onClick={() => { void test(); }}
						>
							<Icon name="search" size={14} />
							{t(testing ? "testing" : "test")}
						</button>
						{onOpenObs !== void 0 ? (
							<button type="button" className="dwsd-btn dwsd-btnGhost" onClick={onOpenObs}>{t("openObsShortcut")}</button>
						) : null}
						<button type="button" className="dwsd-btn dwsd-discard" disabled={!dirty || saving} onClick={discard}>{t("discard")}</button>
						<button
							type="button"
							className="dwsd-btn dwsd-btnPrimary dwsd-save"
							disabled={!dirty || saving || hasInvalid || entry?.support === "unsupported"}
							onClick={() => { void save(); }}
						>
							<Icon name="check" size={14} />
							{t(saving ? "saving" : "save")}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

/** Draft's raw `apiKeyEnv` value (undefined when untouched). */
function draftRawEnv(bucket: TargetDraft | undefined): Primitive | undefined {
	return bucket?.apiKeyEnv;
}
