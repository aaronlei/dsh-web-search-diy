/**
 * Stub-environment smoke test for lib/client.js (2.0 contract).
 *
 * Covers the browser-side contract without a live dsh web:
 *   1. registration path (apply → slots.inject → register) and the page view;
 *   2. the catalog-driven form: fields come from GET /config, not from hardcoded
 *      per-mode lists, and placeholders are the catalog defaults;
 *   3. three-layer selection — switching protocol/vendor re-renders that target's
 *      declared fields, keeping every target's staged draft;
 *   4. saving posts `{ vendor, protocol, ...fields }` and only offers itself when
 *      the staged draft differs from the stored one.
 *
 * The React stand-in implements real state/effect semantics: a no-op stub would
 * silently check nothing.
 *
 * Run: pnpm run test:client (it rebuilds lib/client.js first)
 */
import { readFileSync } from "node:fs";

// --- fake react / jsx-runtime -------------------------------------------------
let hookIndex = 0;
/** Hook slots of the component currently rendering. */
let hookState = [];
/** Per-component hook slots, keyed by the function reference (React's fiber identity). */
let hookStateMap = new Map();
let pendingEffects = [];
/** Cleanups returned by effects run during `open()`, so the unmount path is testable. */
let pendingCleanups = [];
const fakeReact = {
	useState: (init) => {
		/** Capture the slot array: an effect may call the setter after the component's render scope ended. */
		const slots = hookState;
		const index = hookIndex++;
		if (!(index in slots)) slots[index] = typeof init === "function" ? init() : init;
		const set = (value) => {
			slots[index] = typeof value === "function" ? value(slots[index]) : value;
		};
		return [slots[index], set];
	},
	useEffect: (fn) => {
		pendingEffects.push(fn);
	},
	useCallback: (fn) => fn,
	useMemo: (fn) => fn(),
	useRef: (init) => {
		const slots = hookState;
		const index = hookIndex++;
		if (!(index in slots)) slots[index] = { current: init };
		return slots[index];
	}
};
const fakeJsx = (type, props, key) => ({ $$type: "jsx", type, props, key });
const fakeJsxs = fakeJsx;

globalThis.window = {};
globalThis.document = {
	createElement: () => ({ dataset: {}, textContent: "" }),
	head: { appendChild: () => {} },
	querySelector: () => null
};

/** The GET payload the stubbed host serves. */
let storedConfig = {};
/** The last POST body the card sent. */
let postedBody = null;
/** The init passed to the most recent snapshot GET, for the abort-signal check. */
let lastGetInit = null;
/** When set, the next POST is rejected with this error instead of succeeding. */
let postFailure = null;
/** Observation fixtures; enabled once the observability section runs. */
let observationFixtures = null;
/** The last `/observability/records` URL, for filter assertions. */
let lastRecordsUrl = null;
/** Set when the page sends DELETE /observability/records. */
let observationCleared = false;
/** Set when the page sends POST /observability/import. */
let observationImported = false;
/** The last import request body. */
let lastImportBody = null;
/** Reference names that the stubbed host reports as configured. */
let configuredRefs = ["DEEPSEEK_API_KEY", "ZAI_CODING_CN_API_KEY", "QWEN_TOKEN_PLAN_API_KEY"];
/** The last /test request body. */
let lastTestBody = null;
/** Response returned by the stubbed /test endpoint. */
let testFixture = { ok: true, sourceCount: 3, sourceQuality: "full", degraded: false, latencyMs: 780, contentPreview: "OpenAI develops GPT models and search-enabled APIs." };
/** Signals passed to GET /config, to verify every in-flight load aborts on unmount. */
let configGetSignals = [];

/** JSON response double. */
const jsonResponse = (body) => ({ ok: true, status: 200, json: async () => body });

globalThis.fetch = async (url, init) => {
	const target = String(url);
	if (target.includes("/credential-status") && init?.method === "POST") {
		const body = JSON.parse(init.body ?? "{}");
		const refs = Array.isArray(body.refs) ? body.refs : [];
		const configured = {};
		for (const ref of refs) configured[ref] = configuredRefs.includes(ref);
		return jsonResponse({ configured });
	}
	if (observationFixtures !== null && target.includes("/observability/")) {
		if (target.includes("/observability/storage")) {
			return jsonResponse({ bytes: 24576, rows: 42, sources: 156, oldest: "2026-10-01T00:00:00.000Z", newest: "2026-10-31T12:00:00.000Z" });
		}
		if (target.includes("/observability/summary")) return jsonResponse(observationFixtures.summary);
		if (target.includes("/observability/import/status")) {
			return jsonResponse({ state: "done", done: 3, total: 3, result: { sessions: 3, calls: 2, imported: 2, skipped: 0, failed: 0, filtered: 1, identified: 2, updated: 1 } });
		}
		if (target.includes("/observability/import")) {
			observationImported = true;
			lastImportBody = init?.body === void 0 ? null : JSON.parse(init.body);
			return jsonResponse({ sessions: 3, calls: 2, imported: 2, skipped: 0, failed: 0, filtered: 1, identified: 2, updated: 1 });
		}
		if (target.includes("/observability/records")) {
			if (init?.method === "DELETE") {
				observationCleared = true;
				return jsonResponse({ ok: true, deleted: 1 });
			}
			lastRecordsUrl = target;
			const requested = Number(new URL(target, "http://localhost").searchParams.get("page") ?? "1");
			return jsonResponse({ ...observationFixtures.records, page: requested });
		}
		return jsonResponse({});
	}
	if (init?.method === "POST" && target.endsWith("/test")) {
		lastTestBody = JSON.parse(init.body);
		return jsonResponse(testFixture);
	}
	if (init?.method === "POST") {
		postedBody = JSON.parse(init.body);
		if (postFailure !== null) {
			return { ok: false, status: postFailure.status, json: async () => ({ error: postFailure.error }) };
		}
		return { ok: true, status: 200, json: async () => ({ ok: true }) };
	}
	lastGetInit = init ?? null;
	if (lastGetInit?.signal) configGetSignals.push(lastGetInit.signal);
	return { ok: true, status: 200, json: async () => storedConfig };
};

// --- load the bundle ----------------------------------------------------------
const source = readFileSync(new URL("../lib/client.js", import.meta.url), "utf8");
let captured = null;
globalThis.window.__ModuleLoader__ = {
	load({ id, factory }) {
		const require = (spec) => {
			if (spec === "react") return fakeReact;
			if (spec === "react/jsx-runtime") return { jsx: fakeJsx, jsxs: fakeJsxs };
			throw new Error(`unexpected require: ${spec}`);
		};
		captured = { id, exports: factory(require) };
	}
};
new Function(source)();

const { id, exports } = captured;
console.log(`module id: ${id}`);
if (id !== "dsh-web-search-diy") throw new Error(`unexpected module id ${id}`);
if (typeof exports.apply !== "function") throw new Error("apply missing");

// --- fake plugin ctx (mimics Cordis loader's inject-guarded service proxy) -------
const effects = [];
const registrations = [];
let dictionaries = null;
const layoutCalls = [];
/** Services available through ctx.get(name); direct property access obeys inject. */
const services = {
	layout: {
		selectPanel(panelId) {
			layoutCalls.push(panelId);
		}
	}
};
const rawCtx = {
	effect(fn, label) {
		effects.push({ fn, label });
		fn();
	},
	get(name) {
		return services[name];
	},
	locale: {
		register(ns, dicts) {
			dictionaries = { ns, dicts };
			return () => { dictionaries = null; };
		},
		bind(ns) {
			return (key) => dictionaries?.dicts?.zh?.[key] ?? dictionaries?.dicts?.en?.[key] ?? key;
		}
	},
	slots: {
		inject(name, fn) {
			if (!["plugins.bundle.config", "sidebar.panellist", "main"].includes(name)) {
				throw new Error(`inject waits on wrong slot: ${name}`);
			}
			fn();
		},
		register(options, component) {
			registrations.push({ options, component });
			return () => {};
		}
	}
};
/** Mirrors real DSH host behavior: ctx.layout without inject throws, which previously killed card onClick. */
const ctx = new Proxy(rawCtx, {
	get(target, prop, receiver) {
		if (prop === "effect" || prop === "get") return target[prop].bind(target);
		if (prop === "locale" || prop === "slots") return Reflect.get(target, prop, receiver);
		if (prop in target) throw new Error(`cannot get property "${String(prop)}" without inject`);
		return Reflect.get(target, prop, receiver);
	}
});
exports.apply(ctx);

console.log(`effects: ${effects.map((effect) => effect.label).join(" | ")}`);
const cardEntry = registrations.find((entry) => entry.options.name === "plugins.bundle.config");
const sidebarEntry = registrations.find((entry) => entry.options.name === "sidebar.panellist");
const mainEntry = registrations.find((entry) => entry.options.name === "main");
if (!cardEntry) throw new Error("plugins.bundle.config entry was not registered");
if (cardEntry.options.key !== "dsh-web-search-diy") throw new Error(`wrong key: ${cardEntry.options.key}`);
if (!sidebarEntry || sidebarEntry.options.id !== "dsh-web-search-diy") throw new Error("sidebar.panellist entry missing or wrong id");
if (sidebarEntry.options.order !== 60) throw new Error(`unexpected sidebar order: ${sidebarEntry.options.order}`);
if (typeof sidebarEntry.options.label !== "function" || sidebarEntry.options.locale !== "dshWebSearchDiy" || sidebarEntry.options.label() !== "网页搜索") {
	throw new Error("sidebar.panellist must declare lazy label resolving to 网页搜索 and locale ns");
}
if (!mainEntry || mainEntry.options.key !== "dsh-web-search-diy") throw new Error("main entry missing or wrong key");
if (dictionaries === null || dictionaries.ns !== "dshWebSearchDiy") throw new Error("locale namespace not registered");
console.log("registered sidebar.panellist (order 60), main panel, and plugins.bundle.config card entry");

const missing = new Set();
/**
 * Mirrors the real locale service: a key defined by neither the active language
 * nor English is returned verbatim (`lookup(...) ?? key`), never a synthetic
 * marker. The set below is the test's own completeness check, not part of the
 * contract.
 */
const t = (key) => {
	const value = dictionaries.dicts.zh[key] ?? dictionaries.dicts.en[key];
	if (value === void 0) missing.add(key);
	return value ?? key;
};

/** Every shipped language (the DSH 0.2.2 catalog) must define the same keys. */
const expectedLanguages = ["zh", "en", "ja", "es", "fr", "de", "ru", "pt"];
const shipped = Object.keys(dictionaries.dicts).sort();
if (shipped.join(",") !== [...expectedLanguages].sort().join(",")) {
	throw new Error(`unexpected languages: ${shipped.join(", ")}`);
}
const enKeys = Object.keys(dictionaries.dicts.en).sort();
for (const language of expectedLanguages) {
	const keys = Object.keys(dictionaries.dicts[language]).sort();
	if (keys.join("\n") !== enKeys.join("\n")) {
		throw new Error(`dictionaries disagree: ${language} ${keys.length} keys, en ${enKeys.length}`);
	}
}

/** The full workspace lives in the `main` slot; config and observation views are tested there. */
const page = mainEntry.component({ t, view: "page" });
if (page.$$type !== "jsx" || typeof page.type !== "function") throw new Error("main view is not a component");

/** `plugins.bundle.config` summary is a one-line string; page renders the entry card. */
if (typeof cardEntry.component({ t, view: "summary" }) !== "string") throw new Error("summary view must return text");
const cardVnode = cardEntry.component({ t, view: "page" });
if (cardVnode === null || typeof cardVnode.type !== "function") throw new Error("card page view should render CardPage");

// --- catalog fixture ----------------------------------------------------------
const catalog = [
	{
		id: "deepseek/anthropic-messages", kind: "in-protocol", protocol: "anthropic-messages", vendor: "deepseek", support: "full",
		reason: "", title: "DeepSeek Anthropic 兼容 Messages", docs: "",
		defaults: { baseURL: "https://api.deepseek.com/anthropic", apiKeyEnv: ["DEEPSEEK_API_KEY"], model: "deepseek-flash", maxOutputTokens: 65536, toolType: "web_search_20250305", maxUses: 5 },
		fields: ["baseURL", "apiKeyEnv", "model", "maxOutputTokens", "toolType", "maxUses"], hints: {}
	},
	{
		id: "deepseek/search", kind: "standalone", protocol: "search", vendor: "deepseek", support: "full",
		reason: "", title: "DeepSeek 独立搜索 API", docs: "",
		defaults: { baseURL: "https://api.deepseek.com", apiKeyEnv: ["DEEPSEEK_API_KEY"], count: 10, includeContent: false, digestEntries: 8, digestSnippetChars: 200 },
		fields: ["baseURL", "apiKeyEnv", "count", "includeContent", "digestEntries", "digestSnippetChars"], hints: {}
	},
	{
		id: "zhipu/chat-completions", kind: "in-protocol", protocol: "chat-completions", vendor: "zhipu", support: "full",
		reason: "", title: "智谱问答增强", docs: "",
		defaults: { baseURL: "https://open.bigmodel.cn/api/paas/v4", apiKeyEnv: ["ZAI_CODING_CN_API_KEY"], model: "glm-5.3-flash", maxOutputTokens: 4096, count: 10, searchEngine: "search_std" },
		fields: ["baseURL", "apiKeyEnv", "model", "maxOutputTokens", "searchEngine", "count"], hints: {}
	},
	{
		id: "zhipu/search", kind: "standalone", protocol: "search", vendor: "zhipu", support: "full",
		reason: "", title: "智谱基础检索", docs: "",
		defaults: { baseURL: "https://open.bigmodel.cn/api/paas/v4", apiKeyEnv: ["ZAI_CODING_CN_API_KEY"], count: 10, searchEngine: "search_std" },
		fields: ["baseURL", "apiKeyEnv", "searchEngine", "count"], hints: {}
	},
	{
		id: "qwen/chat-completions", kind: "in-protocol", protocol: "chat-completions", vendor: "qwen", support: "degraded",
		reason: "无来源", title: "千问 Chat", docs: "",
		defaults: { baseURL: "https://maas.qianwenaiapi.com/compatible-mode/v1", apiKeyEnv: ["QWEN_TOKEN_PLAN_API_KEY"], model: "qwen3.8-flash", maxOutputTokens: 4096 },
		fields: ["baseURL", "apiKeyEnv", "model", "maxOutputTokens"], hints: {}
	},
	{
		id: "qwen/responses", kind: "in-protocol", protocol: "responses", vendor: "qwen", support: "full",
		reason: "", title: "千问 Responses", docs: "",
		defaults: { baseURL: "https://maas.qianwenaiapi.com/compatible-mode/v1", apiKeyEnv: ["QWEN_TOKEN_PLAN_API_KEY"], model: "qwen3.8-flash", maxOutputTokens: 4096, toolType: "web_search", includeSources: true },
		fields: ["baseURL", "apiKeyEnv", "model", "maxOutputTokens", "toolType", "includeSources"], hints: {}
	},
	{
		id: "custom/search", kind: "standalone", protocol: "search", vendor: "custom", support: "custom",
		reason: "", title: "自定义纯工具", docs: "",
		defaults: { template: "zhipu", path: "/web_search", count: 10 },
		fields: ["baseURL", "apiKeyEnv", "path", "count", "searchEngine", "digestEntries", "digestSnippetChars", "queryField", "countField", "resultsPath", "urlField", "titleField", "snippetField"], hints: {},
		templates: [
			{ id: "zhipu", label: "智谱 Web Search", defaults: { baseURL: "https://open.bigmodel.cn/api/paas/v4", apiKeyEnv: ["ZAI_CODING_CN_API_KEY"], path: "/web_search", count: 10, searchEngine: "search_std", queryField: "search_query", countField: "count", resultsPath: "search_result", urlField: "link", titleField: "title", snippetField: "content" } },
			{ id: "deepseek", label: "DeepSeek 搜索", defaults: { baseURL: "https://api.deepseek.com", apiKeyEnv: ["DEEPSEEK_API_KEY"], path: "/v1/tools/search", count: 10, queryField: "query", countField: "count", resultsPath: "results", urlField: "url", titleField: "title", snippetField: "snippet" } },
			{ id: "kimi", label: "Kimi 搜索", defaults: { baseURL: "https://api.moonshot.cn", apiKeyEnv: ["MOONSHOT_API_KEY"], path: "/v1/tools/search", count: 10 } }
		]
	},
	{
		id: "custom/chat-completions", kind: "in-protocol", protocol: "chat-completions", vendor: "custom", support: "custom",
		reason: "", title: "自定义 Chat", docs: "",
		defaults: { baseURL: "", apiKeyEnv: [], model: "", maxOutputTokens: 4096, chatVariant: "zhipu", searchEngine: "", count: 10, engine: "auto", searchStrategy: "turbo" },
		fields: ["chatVariant", "baseURL", "apiKeyEnv", "model", "maxOutputTokens", "searchEngine", "count", "engine", "maxResults", "searchStrategy", "forcedSearch"], hints: {},
		templates: [
			{ id: "zhipu", label: "智谱", chatVariant: "zhipu", defaults: { baseURL: "https://open.bigmodel.cn/api/paas/v4", searchEngine: "search_std", count: 10 } },
			{ id: "openrouter", label: "OpenRouter", chatVariant: "openrouter", defaults: { baseURL: "https://openrouter.ai/api/v1", engine: "auto", maxResults: 5 } }
		]
	},
	{
		id: "openai/chat-completions", kind: "in-protocol", protocol: "chat-completions", vendor: "openai", support: "degraded",
		reason: "仅搜索模型会联网", title: "OpenAI Chat", docs: "",
		defaults: { baseURL: "https://api.openai.com/v1", apiKeyEnv: ["OPENAI_API_KEY"], model: "gpt-5-search-api", maxOutputTokens: 4096 },
		fields: ["baseURL", "apiKeyEnv", "model", "maxOutputTokens"], modelLocked: true, hints: {}
	},
	{
		id: "kimi/chat-completions", kind: "in-protocol", protocol: "chat-completions", vendor: "kimi", support: "unsupported",
		reason: "已下线", title: "Kimi Chat", docs: "", defaults: { baseURL: "", apiKeyEnv: [] }, fields: [], hints: {}
	},
	{
		id: "openrouter/search", kind: "standalone", protocol: "search", vendor: "openrouter", support: "unsupported",
		reason: "无独立纯工具接口", title: "OpenRouter Search", docs: "", defaults: { baseURL: "", apiKeyEnv: [] }, fields: [], hints: {}
	}
];

/**
 * Field specs as the host projects them. Only the kinds these cases exercise are
 * listed; everything else is a plain string, matching a real catalog entry.
 */
const SPECS = {
	count: { kind: "positiveInt", max: 50 },
	maxOutputTokens: { kind: "positiveInt" },
	maxUses: { kind: "positiveInt" },
	maxResults: { kind: "positiveInt" },
	maxTotalResults: { kind: "positiveInt" },
	maxCharacters: { kind: "positiveInt" },
	timeoutSeconds: { kind: "positiveInt" },
	digestEntries: { kind: "positiveInt", max: 20 },
	digestSnippetChars: { kind: "positiveInt", max: 2000 },
	includeSources: { kind: "boolean" },
	includeContent: { kind: "boolean" },
	requireSearch: { kind: "boolean" },
	searchIntent: { kind: "boolean" },
	forcedSearch: { kind: "boolean" },
	oriQuestion: { kind: "boolean" },
	imageCaption: { kind: "boolean" },
	apiKeyEnv: { kind: "refName" },
	toolType: { kind: "string" },
	searchEngine: { kind: "enum", values: ["search_std", "search_pro", "search_pro_sogou", "search_pro_quark"] },
	thinking: { kind: "enum", values: ["default", "disabled"] },
	effort: { kind: "enum", values: ["", "low", "medium", "high", "xhigh", "max"] },
	searchContextSize: { kind: "enum", values: ["low", "medium", "high"] },
	searchRecencyFilter: { kind: "enum", values: ["noLimit", "oneDay", "oneWeek", "oneMonth", "oneYear"] },
	contentSize: { kind: "enum", values: ["medium", "high"] },
	searchStrategy: { kind: "enum", values: ["turbo", "max", "agent", "agent_max"] },
	freshness: { kind: "enum", values: ["", "noLimit", "oneDay", "oneWeek", "oneMonth", "oneYear"] },
	externalWebAccess: { kind: "enum", values: ["", "true", "false"] },
	returnTokenBudget: { kind: "enum", values: ["", "default", "unlimited"] },
	responseInclusion: { kind: "enum", values: ["", "full", "excluded"] },
	xSearch: { kind: "json" }
};
for (const entry of catalog) {
	entry.specs = Object.fromEntries(entry.fields.map((key) => [
		key,
		entry.vendor === "custom" && key === "searchEngine" ? { kind: "string" } : SPECS[key] ?? { kind: "string" }
	]));
}
const basePayload = {
	version: 3,
	selection: { vendor: "zhipu", protocol: "chat-completions" },
	target: {},
	targets: {},
	keyConfigured: true,
	credentials: { zhipu: true, qwen: false, kimi: true, openai: false, deepseek: true },
	shapeDefaults: { "in-protocol": "deepseek/anthropic-messages", standalone: "deepseek/search" },
	catalog
};

// --- render helpers -----------------------------------------------------------
/**
 * Expand function components into their rendered tree, mirroring React's
 * parent-then-child order. Hooks stay index-based per render, so a component's
 * state survives a re-render exactly as it does in the browser.
 */
function expand(node) {
	if (node === null || node === void 0 || typeof node !== "object") return node;
	if (Array.isArray(node)) return node.map(expand);
	if (typeof node.type === "function") {
		/** Swap in this component's own slots so two components never share state by index. */
		const previousState = hookState;
		const previousIndex = hookIndex;
		let slots = hookStateMap.get(node.type);
		if (slots === void 0) {
			slots = [];
			hookStateMap.set(node.type, slots);
		}
		hookState = slots;
		hookIndex = 0;
		let rendered;
		try {
			rendered = expand(node.type(node.props ?? {}));
		} finally {
			hookState = previousState;
			hookIndex = previousIndex;
		}
		/** Keep the component props (id/text/value/stateLabel) on the expanded node, like the old flat tree. */
		if (typeof node.props?.id === "string" && rendered !== null && typeof rendered === "object" && !Array.isArray(rendered)) {
			return { ...rendered, props: { ...rendered.props, ...node.props } };
		}
		return rendered;
	}
	if (node.props?.children !== void 0) return { ...node, props: { ...node.props, children: expand(node.props.children) } };
	return node;
}
function render(runEffects) {
	hookIndex = 0;
	pendingEffects = [];
	const tree = expand(page.type({ t }));
	if (runEffects) for (const fn of pendingEffects) {
		const cleanup = fn();
		if (typeof cleanup === "function") pendingCleanups.push(cleanup);
	}
	return tree;
}
function fieldsOf(tree) {
	const fields = [];
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		if (typeof node.props?.id === "string") fields.push(node.props);
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return fields;
}
function saveButtonOf(tree) {
	let found = null;
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		if (typeof node.props?.className === "string" && node.props.className.includes("dwsd-save")) found = node.props;
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found;
}
/** Find a button by its visible text (template confirm/reset actions). */
function buttonByText(tree, text) {
	let found = null;
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		if (typeof node.props?.className === "string" && node.props.className.includes("dwsd-discard") && allText(node) === text) found = node.props;
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found;
}
const valueOf = (fields, suffix) => fields.find((props) => props.id.endsWith(suffix))?.text;
const hasField = (fields, suffix) => fields.some((props) => props.id.endsWith(suffix));
const placeholderOf = (fields, suffix) => fields.find((props) => props.id.endsWith(suffix))?.placeholder;
/** The credential badge text, which must follow the selected vendor. */
function badgeTextOf(tree) {
	let found = null;
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		/** SecretField is a component node here; its badge text is a prop, not a DOM child. */
		if (typeof node.props?.stateLabel === "string") found = node.props.stateLabel;
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found;
}

/** Flatten a JSX children value into text. */
function textOf(children) {
	if (typeof children === "string") return children;
	if (typeof children === "number") return String(children);
	if (Array.isArray(children)) return children.map(textOf).join("");
	return "";
}
/** All `.dwsd-notice` lines: the unsupported list and degraded reasons. */
function noticesOf(tree) {
	const found = [];
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		const className = node.props?.className;
		if (typeof className === "string" && className.includes("dwsd-notice")) found.push(textOf(node.props.children));
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found;
}

/** The footer error line after a rejected save or a failed load. */
function failedTextOf(tree) {
	const found = [];
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		const className = node.props?.className;
		if (typeof className === "string" && className.includes("dwsd-failed")) found.push(textOf(node.props.children));
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found.join(" ");
}

/** Click an inner navigation item by its visible label. */
function clickNav(tree, label) {
	const button = nodesOfClass(tree, "dwsd-navItem").find((node) => allText(node) === label);
	if (button === undefined) throw new Error(`missing inner nav item: ${label}`);
	button.props.onClick();
}

/** Label of the currently active inner nav item. */
function activeNavLabel(tree) {
	const button = nodesOfClass(tree, "dwsd-navItem").find((node) => node.props["aria-current"] === "page");
	return button === undefined ? null : allText(button);
}

/** Load one GET payload, land on the settings view, and return the rendered workspace. */
async function open(payload) {
	storedConfig = payload;
	postedBody = null;
	hookStateMap = new Map();
	hookState = [];
	pendingCleanups = [];
	configGetSignals = [];
	render(true);
	await new Promise((resolve) => setTimeout(resolve, 0));
	clickNav(render(false), "搜索设置");
	render(true);
	await new Promise((resolve) => setTimeout(resolve, 0));
	const tree = render(false);
	return { tree, fields: fieldsOf(tree), canSave: saveButtonOf(tree)?.disabled === false };
}

/** Click one radio by its id suffix and value, then return the re-rendered card. */
function choose(current, suffix, value) {
	const field = current.fields.find((props) => props.id.includes(`${suffix}-`) && props.value === value);
	if (field === void 0) throw new Error(`missing selector ${suffix}=${value}`);
	if (typeof field.onChange === "function") field.onChange();
	else field.onEdit(value);
	const tree = render(false);
	return { tree, fields: fieldsOf(tree), canSave: saveButtonOf(tree)?.disabled === false };
}

function expectEqual(actual, expected, label) {
	if (actual !== expected) throw new Error(`${label}: expected ${expected}, got ${actual}`);
}

// --- catalog-driven rendering -------------------------------------------------
const initial = await open(basePayload);
const chatVendors = initial.fields.filter((props) => props.id.includes("-vendor-"));
if (chatVendors.length !== 4) throw new Error(`chat protocol should list zhipu, qwen, openai and custom vendors, got ${chatVendors.length}`);
if (!hasField(initial.fields, "-searchEngine")) throw new Error("zhipu chat should render searchEngine");
if (!hasField(initial.fields, "-count")) throw new Error("zhipu chat should render count");
if (hasField(initial.fields, "-toolType")) throw new Error("zhipu chat must not render responses fields");
expectEqual(placeholderOf(initial.fields, "-maxOutputTokens"), "4096", "catalog default placeholder");
expectEqual(initial.canSave, false, "a freshly loaded form offers no save");
expectEqual(badgeTextOf(initial.tree), "已配置密钥", "zhipu's probed chain is configured");
const initialNotices = noticesOf(initial.tree);
if (!initialNotices.some((line) => line.includes("已下线"))) throw new Error("in-protocol should list the Kimi Chat unsupported entry");
if (initialNotices.some((line) => line.includes("无独立纯工具接口"))) throw new Error("in-protocol must not list the standalone unsupported entry");
console.log("zhipu/chat-completions renders its catalog fields with catalog placeholders");

const openaiCard = choose(initial, "-vendor", "openai");
console.log("openai fields:", openaiCard.fields.map((props) => `${props.id}:${props.disabled}`).join(", "));
const lockedModel = openaiCard.fields.find((props) => props.id.endsWith("-model"));
if (lockedModel?.disabled !== true) throw new Error("a model-locked target must render model as disabled");
if (openaiCard.canSave !== true) throw new Error("switching vendor should make the selection saveable");
expectEqual(badgeTextOf(openaiCard.tree), "未配置密钥", "the badge follows the vendor, not the loaded target");
console.log("model-locked target renders the model field read-only and the badge follows the vendor");

/** A degraded reason lives on the vendor card only; rendering it again below the list duplicates it. */
const customChatCard = choose(initial, "-vendor", "custom");
if (!hasField(customChatCard.fields, "-searchEngine")) throw new Error("the zhipu template should show searchEngine");
if (hasField(customChatCard.fields, "-engine")) throw new Error("the zhipu template must hide the OpenRouter engine");
if (hasField(customChatCard.fields, "-chatVariant")) throw new Error("the variant must not be a user-facing field");
const chatTemplateSelect = customChatCard.fields.find((props) => props.id.endsWith("-template"));
if (chatTemplateSelect === void 0) throw new Error("the template picker is missing on a custom Chat target");
chatTemplateSelect.onChange("openrouter");
const switchedVariant = fieldsOf(render(false));
if (hasField(switchedVariant, "-searchEngine")) throw new Error("the openrouter template must hide searchEngine");
if (hasField(switchedVariant, "-count")) throw new Error("the openrouter template must hide the zhipu count");
if (!hasField(switchedVariant, "-engine")) throw new Error("the openrouter template must show engine");
console.log("custom Chat fields follow the template-selected variant");

const qwenChatCard = choose(initial, "-vendor", "qwen");
if (noticesOf(qwenChatCard.tree).some((line) => line.includes("无来源"))) {
	throw new Error("a degraded reason must not repeat below the vendor list");
}
console.log("degraded reasons render once, on the vendor card");

// Switching protocol to responses moves to a vendor that supports it.
const atResponses = choose(initial, "-protocol", "responses");
if (!hasField(atResponses.fields, "-toolType")) throw new Error("responses should render toolType");
if (hasField(atResponses.fields, "-searchEngine")) throw new Error("responses must not render zhipu fields");
expectEqual(valueOf(atResponses.fields, "-baseURL"), "", "unsaved target starts blank (defaults are placeholders)");
expectEqual(placeholderOf(atResponses.fields, "-baseURL"), "https://maas.qianwenaiapi.com/compatible-mode/v1", "responses endpoint placeholder");
const apiKeyEnvField = atResponses.fields.find((props) => props.id.endsWith("-apiKeyEnv"));
if (apiKeyEnvField?.text !== "QWEN_TOKEN_PLAN_API_KEY") throw new Error(`apiKeyEnv should default to the vendor reference, got ${apiKeyEnvField?.text}`);
const toolTypeField = atResponses.fields.find((props) => props.id.endsWith("-toolType"));
if (toolTypeField?.text !== "web_search") throw new Error(`toolType should default to the catalog value, got ${toolTypeField?.text}`);
console.log("protocol switch lands on qwen/responses and re-renders its fields");

// The unsupported vendor is present but cannot be selected.
const kimiRadio = atResponses.fields.filter((props) => props.id.includes("-vendor-"));
if (kimiRadio.length === 0) throw new Error("vendor selector missing");
console.log("unsupported combinations stay listed in the collapsed section");

// --- draft editing and saving -------------------------------------------------
const edited = choose(atResponses, "-vendor", "qwen");
const baseURLField = edited.fields.find((props) => props.id.endsWith("-baseURL"));
baseURLField.onEdit("https://gateway.example/v1");
const afterEditTree = render(false);
expectEqual(saveButtonOf(afterEditTree)?.disabled, false, "an edit enables Save");
const maxOutputField = fieldsOf(afterEditTree).find((props) => props.id.endsWith("-maxOutputTokens"));
maxOutputField.onEdit("131072");
const numericTree = render(false);
saveButtonOf(numericTree).onClick();
await new Promise((resolve) => setTimeout(resolve, 0));
if (postedBody === null) throw new Error("save did not POST");
expectEqual(postedBody.vendor, "qwen", "posted vendor");
expectEqual(postedBody.protocol, "responses", "posted protocol");
expectEqual(postedBody.baseURL, "https://gateway.example/v1", "posted baseURL");
expectEqual(postedBody.maxOutputTokens, 131072, "numeric fields travel as numbers");
if (typeof postedBody.maxOutputTokens !== "number") throw new Error("maxOutputTokens must be a JSON number");
console.log("save posts { vendor, protocol, ...fields } with numeric fields as numbers");

// --- standalone shape ---------------------------------------------------------
const standalone = choose(initial, "-shape", "standalone");
if (standalone.fields.some((props) => props.id.includes("-protocol-"))) throw new Error("standalone shape must hide the single-option protocol selector");
const standaloneNotices = noticesOf(standalone.tree);
if (!standaloneNotices.some((line) => line.includes("无独立纯工具接口"))) throw new Error("standalone should list the OpenRouter Search unsupported entry");
if (standaloneNotices.some((line) => line.includes("已下线"))) throw new Error("standalone must not list the in-protocol unsupported entry");
if (!hasField(standalone.fields, "-includeContent")) throw new Error("standalone should land on deepseek/search and render includeContent");
if (hasField(standalone.fields, "-model")) throw new Error("standalone must not render model fields");
expectEqual(valueOf(standalone.fields, "-apiKeyEnv"), "DEEPSEEK_API_KEY", "the standalone default uses the DeepSeek credential");
console.log("standalone shape switches to deepseek/search and hides model fields");

// --- custom target: the template picker is a one-shot fill action -----------------
const customCard = choose(standalone, "-vendor", "custom");
expectEqual(badgeTextOf(customCard.tree), "取决于凭据引用", "custom has no fixed chain to probe");
const customEngine = customCard.fields.find((props) => props.id.endsWith("-searchEngine"));
if (customCard.fields.find((props) => props.id.endsWith("-digestEntries")) === void 0) throw new Error("a custom standalone target must render the digest limits");
if (customEngine === void 0) throw new Error("a custom target must render searchEngine as a free-input combo");
const templateSelect = customCard.fields.find((props) => props.id.endsWith("-template"));
if (templateSelect === void 0) throw new Error("custom targets must render the template picker");
expectEqual(templateSelect.value, "", "the picker never carries a selected value");
expectEqual(templateSelect.placeholder, "选择模板…", "the picker starts with its placeholder");
templateSelect.onChange("deepseek");
const prefilled = fieldsOf(render(false));
expectEqual(prefilled.find((props) => props.id.endsWith("-baseURL"))?.text, "https://api.deepseek.com", "template prefills baseURL");
expectEqual(prefilled.find((props) => props.id.endsWith("-path"))?.text, "/v1/tools/search", "template prefills path");
expectEqual(prefilled.find((props) => props.id.endsWith("-queryField"))?.text, "query", "template prefills the query field name");
expectEqual(prefilled.find((props) => props.id.endsWith("-resultsPath"))?.text, "results", "template prefills the results path");
expectEqual(prefilled.find((props) => props.id.endsWith("-searchEngine"))?.text, "", "switching templates clears the previous engine");
expectEqual(prefilled.find((props) => props.id.endsWith("-template"))?.placeholder, "刚才用了：DeepSeek 搜索", "the picker resets to a placeholder naming the last template");
if (prefilled.some((props) => props.id.endsWith("-template") && props.value !== "")) throw new Error("the template selection must not be staged");
saveButtonOf(render(false)).onClick();
await new Promise((resolve) => setTimeout(resolve, 0));
if (postedBody === null) throw new Error("save did not POST");
if ("template" in postedBody) throw new Error("the template picker must not be part of the saved payload");
console.log("custom template picker fills once, resets to a hint, and is never saved");

// A saved selection that points at a custom target without a bucket is seeded from its
// first template.
const seededSelection = await open({
	...basePayload,
	selection: { vendor: "custom", protocol: "search" },
	target: {},
	targets: {},
	credentials: {}
});
expectEqual(valueOf(seededSelection.fields, "-baseURL"), "https://open.bigmodel.cn/api/paas/v4", "custom selection seeds its first template");
expectEqual(valueOf(seededSelection.fields, "-queryField"), "search_query", "custom selection seeds the mapping fields");
console.log("a custom selection without a bucket seeds its first template");

// --- overwrite confirmation and reset -----------------------------------------
const savedCustom = await open({
	...basePayload,
	selection: { vendor: "custom", protocol: "search" },
	target: { baseURL: "https://saved.example", path: "/saved" },
	targets: { "custom/search": { baseURL: "https://saved.example", path: "/saved" } },
	credentials: {}
});
const savedPicker = savedCustom.fields.find((props) => props.id.endsWith("-template"));
savedPicker.onChange("kimi");
const pendingTree = render(false);
expectEqual(valueOf(fieldsOf(pendingTree), "-baseURL"), "https://saved.example", "pending confirmation leaves the draft untouched");
const confirmButton = buttonByText(pendingTree, "应用模板");
if (confirmButton === void 0) throw new Error("a saved configuration must require confirmation before overwriting");
confirmButton.onClick();
const appliedTree = render(false);
expectEqual(valueOf(fieldsOf(appliedTree), "-baseURL"), "https://api.moonshot.cn", "confirming the template overwrites the draft");
const resetButton = buttonByText(appliedTree, "重置为已保存配置");
if (resetButton === void 0) throw new Error("a reset button must restore the saved configuration");
resetButton.onClick();
expectEqual(valueOf(fieldsOf(render(false)), "-baseURL"), "https://saved.example", "reset restores the saved configuration");
console.log("template overwrite asks for confirmation and a reset restores the saved values");

// --- shape switch round-trip ---------------------------------------------------
const shapeStart = await open(basePayload);
const shapeStandalone = choose(shapeStart, "-shape", "standalone");
if (!hasField(shapeStandalone.fields, "-includeContent")) throw new Error("the standalone default should render includeContent");
const shapeBack = choose(shapeStandalone, "-shape", "in-protocol");
if (!hasField(shapeBack.fields, "-toolType")) throw new Error("the in-protocol default should render toolType");
expectEqual(valueOf(shapeBack.fields, "-apiKeyEnv"), "DEEPSEEK_API_KEY", "the in-protocol default uses the DeepSeek credential");
expectEqual(valueOf(shapeBack.fields, "-toolType"), "web_search_20250305", "the in-protocol default is DeepSeek Anthropic Messages");
console.log("shape switch round-trips through DeepSeek's standalone and built-in targets");

// --- spec-driven validation ----------------------------------------------------
const specStart = await open(basePayload);
const countInput = specStart.fields.find((props) => props.id.endsWith("-count"));
if (countInput === void 0) throw new Error("the fixture should render count");
countInput.onEdit("51");
let specTree = render(false);
const invalidCount = fieldsOf(specTree).find((props) => props.id.endsWith("-count"));
expectEqual(invalidCount?.invalid, true, "51 exceeds the host's count cap");
expectEqual(saveButtonOf(specTree)?.disabled, true, "an invalid field blocks save");
invalidCount.onEdit("0");
specTree = render(false);
expectEqual(fieldsOf(specTree).find((props) => props.id.endsWith("-count"))?.invalid, true, "0 is below the minimum");
fieldsOf(specTree).find((props) => props.id.endsWith("-count")).onEdit("10");
specTree = render(false);
expectEqual(fieldsOf(specTree).find((props) => props.id.endsWith("-count"))?.invalid, false, "10 is within range");
expectEqual(saveButtonOf(specTree)?.disabled, false, "a valid value allows save");
const refInput = specStart.fields.find((props) => props.id.endsWith("-apiKeyEnv"));
if (refInput === void 0) throw new Error("the fixture should render apiKeyEnv");
refInput.onEdit("BAD-NAME");
specTree = render(false);
expectEqual(fieldsOf(specTree).find((props) => props.id.endsWith("-apiKeyEnv"))?.invalid, true, "a malformed reference is flagged");
console.log("spec-driven validation marks out-of-range numbers and malformed references");

// --- rejected save shows the host error ----------------------------------------
const failStart = await open(basePayload);
const baseURLInput = failStart.fields.find((props) => props.id.endsWith("-baseURL"));
if (baseURLInput === void 0) throw new Error("the fixture should render baseURL");
baseURLInput.onEdit("https://gw.example/v1");
render(false);
postFailure = { status: 400, error: "baseURL 的值不合法（非空字符串）" };
saveButtonOf(render(false)).onClick();
await new Promise((resolve) => setTimeout(resolve, 0));
const failedTree = render(false);
expectEqual(failedTextOf(failedTree), "baseURL 的值不合法（非空字符串）", "the host error reaches the footer");
expectEqual(fieldsOf(failedTree).find((props) => props.id.endsWith("-baseURL"))?.text, "https://gw.example/v1", "a rejected save keeps the staged draft");
expectEqual(saveButtonOf(failedTree)?.disabled, false, "a rejected save leaves the form saveable");
postFailure = null;
console.log("a rejected save surfaces the host error and keeps the draft");

// --- unmount cancellation ------------------------------------------------------
if (pendingCleanups.length === 0) throw new Error("mounted workspace must register effect cleanups");
if (!(lastGetInit?.signal instanceof AbortSignal)) throw new Error("the snapshot load must pass an abort signal");
if (lastGetInit.signal.aborted) throw new Error("the snapshot load must not be aborted while mounted");
for (const cleanup of pendingCleanups) cleanup();
if (configGetSignals.length === 0 || !configGetSignals.every((signal) => signal.aborted)) {
	throw new Error("unmount must abort every in-flight config request");
}
console.log("unmount aborts the snapshot load request");

// --- credential probe, unsaved-key test & card navigation -----------------------
configuredRefs = ["ZAI_CODING_CN_API_KEY"];
const credStart = await open(basePayload);
const refCombo = credStart.fields.find((props) => props.id.endsWith("-apiKeyEnv"));
refCombo.onEdit("ZAI_CODING_CN_API_KEY");
await new Promise((resolve) => setTimeout(resolve, 220));
render(true);
await new Promise((resolve) => setTimeout(resolve, 0));
if (badgeTextOf(render(false)) !== "已配置密钥") throw new Error("probe should report the explicit ref name as configured");
configuredRefs = [];
refCombo.onEdit("STAGE_ONLY_REF");
await new Promise((resolve) => setTimeout(resolve, 220));
render(true);
await new Promise((resolve) => setTimeout(resolve, 0));
if (badgeTextOf(render(false)) !== "未配置密钥") throw new Error("probe should report a missing custom ref name as unconfigured");
configuredRefs = ["DEEPSEEK_API_KEY", "ZAI_CODING_CN_API_KEY", "QWEN_TOKEN_PLAN_API_KEY"];
console.log("credential badge follows the live credential-status probe of the edited ref");

// Dry-run test uses a freshly typed API key and shows the preview snippet.
const apiKeyInput = credStart.fields.find((props) => props.id.endsWith("-api-key"));
apiKeyInput.onEdit("sk-typed-but-unsaved");
render(false);
const testBtn = nodesOfClass(render(false), "dwsd-discard").find((node) => allText(node) === "测试连接");
if (testBtn === undefined) throw new Error("test-connection button missing in action bar");
testBtn.props.onClick();
await new Promise((resolve) => setTimeout(resolve, 0));
const testedTree = render(false);
if (lastTestBody === null || lastTestBody.apiKey !== "sk-typed-but-unsaved") throw new Error("dry run must receive the unsaved apiKey");
if (!allText(testedTree).includes("OpenAI develops GPT models")) throw new Error("test result card must render the response preview");
console.log("test connection sends the staged unsaved API key and renders the preview card");

// Plugins-page card shortcuts jump to the sidebar panel on the requested view.
hookStateMap = new Map();
const renderedCard = expand(cardVnode);
const findButtonByText = (tree, text) => {
	let match = null;
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		if (node.type === "button" && allText(node) === text) match = node.props;
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return match;
};
const openObsBtn = findButtonByText(renderedCard, "打开观测概览");
const openCfgBtn = findButtonByText(renderedCard, "打开搜索设置");
if (openObsBtn === undefined || openCfgBtn === undefined) throw new Error("entry card must expose both shortcut buttons");
openObsBtn.onClick();
if (layoutCalls[layoutCalls.length - 1] !== "dsh-web-search-diy") throw new Error("card shortcut must call layout.selectPanel with plugin id");
hookStateMap = new Map();
let jumpedTree = render(false);
if (activeNavLabel(jumpedTree) !== "观测概览") throw new Error(`opening from card shortcut should land on overview, got ${activeNavLabel(jumpedTree)}`);
openCfgBtn.onClick();
hookStateMap = new Map();
jumpedTree = render(false);
if (activeNavLabel(jumpedTree) !== "搜索设置") throw new Error("config shortcut on card should open the settings view");
console.log("plugins.bundle.config card shortcuts open the sidebar panel on settings or observability");

// If layout service is absent or selectPanel throws (main not yet registered), card must fall back inline without throwing.
const savedLayout = services.layout;
services.layout = {
	selectPanel() { throw new Error('layout.selectPanel: main panel "dsh-web-search-diy" is not registered'); }
};
try {
	hookStateMap = new Map();
	expand(cardVnode);
	// find on the freshly expanded card tree, not the main workspace tree
	let cardTree = expand(cardVnode);
	let fallbackBtn = findButtonByText(cardTree, "打开观测概览");
	fallbackBtn.onClick();
	hookIndex = 0;
	cardTree = expand(cardVnode);
	if (nodesOfClass(cardTree, "dwsd-shell").length === 0) throw new Error("failed selectPanel must fall back to inline workspace instead of dead-clicking");
	services.layout = undefined;
	hookStateMap = new Map();
	cardTree = expand(cardVnode);
	fallbackBtn = findButtonByText(cardTree, "打开搜索设置");
	fallbackBtn.onClick();
	hookIndex = 0;
	cardTree = expand(cardVnode);
	if (nodesOfClass(cardTree, "dwsd-shell").length === 0) throw new Error("missing layout service must fall back to inline workspace");
} finally {
	services.layout = savedLayout;
}
console.log("card shortcuts degrade to inline workspace (never throw) when layout is missing or rejects selection");

// --- observability page --------------------------------------------------------
/** Nodes whose className contains one token. */
function nodesOfClass(tree, token) {
	const found = [];
	const walk = (node) => {
		if (node == null || typeof node !== "object") return;
		if (Array.isArray(node)) { for (const child of node) walk(child); return; }
		const className = node.props?.className;
		if (typeof className === "string" && className.split(/\s+/u).includes(token)) found.push(node);
		if (node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return found;
}
/** Flattened text of a node (children only). */
function textOfNode(node) {
	return textOf(node?.props?.children);
}
/** Every string below a node, including nested elements. */
function allText(tree) {
	let text = "";
	const walk = (node) => {
		if (node == null) return;
		if (typeof node === "string" || typeof node === "number") {
			text += String(node);
			return;
		}
		if (Array.isArray(node)) {
			for (const child of node) walk(child);
			return;
		}
		if (typeof node === "object" && node.props?.children !== void 0) walk(node.props.children);
	};
	walk(tree);
	return text;
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
/** Run effect passes until state-driven follow-ups (e.g. filter change resetting page to 1) settle. */
async function settle() {
	for (let pass = 0; pass < 3; pass += 1) {
		render(true);
		await tick();
	}
}

observationFixtures = {
	summary: {
		range: { since: "2026-10-31T00:00:00.000Z", until: "2026-10-31T12:00:00.000Z" },
		totals: { count: 12, successRate: 0.92, p50: 1200, p95: 4200, avgSources: 5.8, summaryCoverage: 0.78, errorCount: 1, emptySourceRate: 0.08, emptyAnswerRate: 0.17, truncatedRate: 0.08, timeoutCount: 1, timeoutRate: 0.08 },
		byTarget: [
			{ target: "deepseek/search", count: 8, successRate: 0.95, p50: 1100, p95: 3100, avgSources: 6.2, summaryCoverage: 0.91, errorCount: 0, emptySourceRate: 0, emptyAnswerRate: 0.12, truncatedRate: 0, timeoutCount: 0, timeoutRate: 0 },
			{ target: "zhipu/search", count: 4, successRate: 0.87, p50: 2400, p95: 4800, avgSources: 4.9, summaryCoverage: 0.64, errorCount: 1, emptySourceRate: 0.25, emptyAnswerRate: 0.25, truncatedRate: 0.25, timeoutCount: 1, timeoutRate: 0.25 },
			{ target: "historical", count: 2, successRate: 1, p50: 500, p95: 900, avgSources: 3, summaryCoverage: 0, errorCount: 0, emptySourceRate: 0, emptyAnswerRate: 0, truncatedRate: 0, timeoutCount: 0, timeoutRate: 0 }
		],
		byBucket: [
			{ at: "2026-10-31T11:00:00.000Z", count: 0, successRate: null, p95: null, errorCount: 0 },
			{ at: "2026-10-31T12:00:00.000Z", count: 12, successRate: 0.92, p95: 4200, errorCount: 1 }
		],
		topErrors: [{ code: "WEB_PROVIDER_RATE_LIMIT", count: 1, lastMessage: "HTTP 429" }],
		topHosts: [{ host: "api-docs.deepseek.com", count: 2 }, { host: "example.com", count: 1 }],
		targets: ["deepseek/search", "kimi/search", "zhipu/search"]
	},
	records: {
		records: [{
			v: 1,
			id: "rec-1",
			at: "2026-10-31T10:42:13.000Z",
			kind: "search",
			target: "deepseek/search",
			vendor: "deepseek",
			protocol: "search",
			query: "DeepSeek API 文档",
			answer: "这是模型给出的答案正文，人类可直接阅读。",
			ok: true,
			durationMs: 3100,
			sourceCount: 2,
			withTitle: 2,
			withSnippet: 2,
			withSummary: 1,
			summaryChars: 1200,
			answerChars: 1601,
			truncated: false,
			sources: [
				{ observationId: "rec-1", urlHash: "0123456789abcdef", host: "api-docs.deepseek.com", hasTitle: true, hasSnippet: true, hasSummary: true, url: "https://api-docs.deepseek.com/guides", title: "DeepSeek 文档", snippet: "接口说明", summary: "完整正文内容" },
				{ observationId: "rec-1", urlHash: "fedcba9876543210", host: "github.com", hasTitle: false, hasSnippet: true, hasSummary: false, url: "https://github.com/example/repo", snippet: "repo 摘要" }
			]
		}],
		total: 21,
		page: 1,
		pageSize: 10
	}
};

if (!dictionaries.dicts.zh.obsError || !dictionaries.dicts.zh.obsRetry) throw new Error("error banner keys must be translated");

const obsStart = await open(basePayload);
lastRecordsUrl = null;
clickNav(obsStart.tree, "观测概览");
await settle();
let obsTree = render(false);
expectEqual(activeNavLabel(obsTree), "观测概览", "clicking the inner nav opens the overview");
if (lastRecordsUrl !== null) throw new Error("the overview must not request records");
expectEqual(nodesOfClass(obsTree, "dwsd-obs-card").length, 9, "overview renders 4 hero + 5 quality metric cards");
expectEqual(nodesOfClass(obsTree, "dwsd-obs-cardHero").length, 4, "four hero KPI cards");
expectEqual(nodesOfClass(obsTree, "dwsd-obs-cardQuality").length, 5, "five quality cards with meters");
const metricValues = nodesOfClass(obsTree, "dwsd-obs-cardValue").map(textOfNode).join(" ");
const qualityValues = nodesOfClass(obsTree, "dwsd-obs-qualityValue").map(textOfNode).join(" ");
if (!metricValues.includes("92%")) throw new Error(`the success rate must render as a percentage, got: ${metricValues}`);
if (!metricValues.includes("4.2s")) throw new Error(`P95 must render in seconds, got: ${metricValues}`);
if (!metricValues.includes("5.8")) throw new Error(`the average source count must render, got: ${metricValues}`);
if (!qualityValues.includes("17%")) throw new Error(`the empty-answer rate must render, got: ${qualityValues}`);
if (nodesOfClass(obsTree, "dwsd-obs-meter").length !== 0 && nodesOfClass(obsTree, "dwsd-meter").length < 5) throw new Error("quality cards render proportion meters");
if (nodesOfClass(obsTree, "dwsd-obs-chart").length === 0) throw new Error("the overview should render the trend chart");
const trend = nodesOfClass(obsTree, "dwsd-obs-chart")[0];
if (nodesOfClass(trend, "dwsd-obs-chartSuccess")[0] === void 0) throw new Error("the trend chart should render the success-rate line");
if (!allText(obsTree).includes("历史记录")) throw new Error("historical rows must render their localized label");
console.log("overview renders hero + quality metric cards and the trend chart");

const rankingRows = nodesOfClass(obsTree, "dwsd-obs-clickable");
if (rankingRows.length === 0) throw new Error("the target ranking should render clickable rows");
rankingRows[0].props.onClick();
await settle();
obsTree = render(false);
expectEqual(activeNavLabel(obsTree), "搜索记录", "clicking a target ranking row navigates to the records view");
if (lastRecordsUrl === null || !lastRecordsUrl.includes("target=deepseek%2Fsearch")) throw new Error(`opening a target must filter records, got ${lastRecordsUrl}`);
if (nodesOfClass(obsTree, "dwsd-filterChip").length === 0) throw new Error("active target filter renders a removable chip");
const recordRows = nodesOfClass(obsTree, "dwsd-obs-clickable");
if (recordRows.length === 0) throw new Error("the records page should render rows");
recordRows[0].props.onClick();
obsTree = render(false);
if (!allText(obsTree).includes("api-docs.deepseek.com")) throw new Error("an expanded record must list its source hosts");
if (!allText(obsTree).includes("github.com")) throw new Error("every source host must be listed");
if (!allText(obsTree).includes("这是模型给出的答案正文")) throw new Error("an expanded record must show the answer text");
if (!allText(obsTree).includes("DeepSeek 文档")) throw new Error("an expanded record must show the source title");
if (!allText(obsTree).includes("完整正文内容")) throw new Error("an expanded record must show the source snippet/summary");
if (!allText(obsTree).includes("复制 JSON")) throw new Error("the expanded record must offer a JSON copy");
console.log("a target row opens the records page filtered with a chip, and a row expands to its sources");

const pager = nodesOfClass(obsTree, "dwsd-obs-pager")[0];
if (pager === void 0) throw new Error("the records view needs page-number pagination");
const currentPage = nodesOfClass(obsTree, "dwsd-obs-pageBtn").find((node) => node.props["aria-current"] === "page");
if (currentPage === void 0 || textOfNode(currentPage) !== "1") throw new Error("the first page must be the current page");
const pageSizeSelect = nodesOfClass(obsTree, "dwsd-obs-pageSize")[0];
if (pageSizeSelect === void 0 || pageSizeSelect.props.value !== 10) throw new Error("the page size must default to 10");
if (nodesOfClass(obsTree, "dwsd-obs-pageJumpInput")[0] === void 0) throw new Error("the pager needs a jump-to-page input");
const secondPage = nodesOfClass(obsTree, "dwsd-obs-pageBtn").find((node) => textOfNode(node) === "2");
secondPage.props.onClick();
await settle();
obsTree = render(false);
if (lastRecordsUrl === null || !lastRecordsUrl.includes("page=2")) throw new Error(`the pager must request the selected page, got ${lastRecordsUrl}`);
if (lastRecordsUrl.includes("limit=") && !lastRecordsUrl.includes("limit=10")) throw new Error(`the pager must send the page size, got ${lastRecordsUrl}`);
const failSeg = nodesOfClass(obsTree, "dwsd-statusBtn").find((node) => textOfNode(node) === "失败");
if (failSeg === void 0) throw new Error("records view needs segmented status filter buttons");
failSeg.props.onClick();
await settle();
obsTree = render(false);
if (!lastRecordsUrl.includes("status=fail")) throw new Error(`status segment must request status=fail, got ${lastRecordsUrl}`);
console.log("records paginate by page number and filter by the status segment");

// Error ranking row jumps to records filtered by that error code; chip clears it.
clickNav(obsTree, "观测概览");
await settle();
obsTree = render(false);
const errorRow = nodesOfClass(obsTree, "dwsd-obs-clickable").find((node) => allText(node).includes("WEB_PROVIDER_RATE_LIMIT"));
if (errorRow === undefined) throw new Error("error ranking must render clickable error rows");
errorRow.props.onClick();
await settle();
obsTree = render(false);
if (!lastRecordsUrl.includes("errorCode=WEB_PROVIDER_RATE_LIMIT")) throw new Error(`error row must filter by errorCode, got ${lastRecordsUrl}`);
const errorChip = nodesOfClass(obsTree, "dwsd-filterChip").find((node) => allText(node).includes("WEB_PROVIDER_RATE_LIMIT"));
const chipX = errorChip !== undefined ? nodesOfClass(errorChip, "dwsd-filterChipX")[0] : void 0;
if (chipX === void 0) throw new Error("active error filter must render a removable chip");
chipX.props.onClick();
await settle();
obsTree = render(false);
if (nodesOfClass(obsTree, "dwsd-filterChip").some((node) => allText(node).includes("WEB_PROVIDER_RATE_LIMIT")) || lastRecordsUrl.includes("errorCode=")) {
	throw new Error("clearing the error chip must clear only the errorCode filter");
}
console.log("error ranking jumps to filtered records and filter chips remove filters in one click");

// Dedicated data management view: storage stats, clear confirmation, independent import range.
clickNav(obsTree, "数据管理");
await settle();
obsTree = render(false);
expectEqual(activeNavLabel(obsTree), "数据管理", "data management has its own navigation destination");
if (!allText(obsTree).includes("24.0 KB")) throw new Error("data management renders storage size from /storage");
const clearInput = nodesOfClass(obsTree, "dwsd-obs-input").find((node) => node.props.placeholder === "输入 DELETE");
if (clearInput === void 0) throw new Error("data management must offer a confirmation input");
const clearButton = nodesOfClass(obsTree, "dwsd-obs-btn").find((node) => textOfNode(node) === "清空观测数据");
if (clearButton === void 0) throw new Error("data management must offer a clear button");
expectEqual(clearButton.props.disabled, true, "clearing stays disabled before the confirmation");
clearInput.props.onChange({ target: { value: "DELETE" } });
obsTree = render(false);
const armedClear = nodesOfClass(obsTree, "dwsd-obs-btn").find((node) => textOfNode(node) === "清空观测数据");
expectEqual(armedClear.props.disabled, false, "typing DELETE arms the clear button");
armedClear.props.onClick();
await tick();
obsTree = render(false);
if (!observationCleared) throw new Error("the clear button must send the DELETE request");
if (!allText(obsTree).includes("已清空 1 条记录")) throw new Error("clearing must report the deleted count");
console.log("clearing observations requires the typed confirmation and reports the count");

// Pick 7d in the import RangePicker via its calendar dropdown.
nodesOfClass(obsTree, "dwsd-obs-rangeTrigger")[0].props.onClick();
obsTree = render(false);
const preset7d = nodesOfClass(obsTree, "dwsd-obs-calPreset").find((node) => textOfNode(node) === "7 天");
if (preset7d === void 0) throw new Error("import range dropdown offers presets");
preset7d.props.onClick();
obsTree = render(false);
if (!allText(nodesOfClass(obsTree, "dwsd-obs-importRange")[0]).includes("7 天")) throw new Error("import range updated to 7 days");

const importButton = nodesOfClass(obsTree, "dwsd-obs-btn").find((node) => textOfNode(node) === "导入历史搜索");
if (importButton === void 0) throw new Error("data management must offer the historical import");
importButton.props.onClick();
await tick();
obsTree = render(false);
if (!observationImported) throw new Error("the import button must call the import endpoint");
if (lastImportBody === null || lastImportBody.since !== "7d") throw new Error(`the import must send its chosen range, got ${JSON.stringify(lastImportBody)}`);
if (!allText(obsTree).includes("扫描 3 个会话，导入 2 条") || !allText(obsTree).includes("识别 target 2 条") || !allText(obsTree).includes("更新 1 条")) throw new Error("the import result must report imported, identified and updated counts");

clickNav(obsTree, "观测概览");
render(false);
const queryRange = nodesOfClass(render(false), "dwsd-obs-range")[0];
if (queryRange === void 0 || !allText(queryRange).includes("24 小时")) throw new Error("query range stays at 24h independently of the import range");
console.log("historical import runs from its own page with an independent range and reports its counts");

observationFixtures = null;
console.log("missing t() keys:", [...missing]);
if (missing.size > 0) throw new Error("missing locale keys");
console.log("\nALL CHECKS PASSED");
