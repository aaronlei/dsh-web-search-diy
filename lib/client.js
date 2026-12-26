window.__ModuleLoader__.load({
	id: "dsh-web-search-diy",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/consts.ts
		/**
		* Client-half constants: the loader id, the locale namespace and the two host
		* endpoints this card talks to.
		*/
		/** Stable plugin id, stamped into the loader handoff. */
		const ID = "dsh-web-search-diy";
		/** Locale namespace for this card's strings. */
		const NS = "dshWebSearchDiy";
		/** Config endpoint the host half serves. */
		const CONFIG_URL = "/api/web-search-diy/config";
		/** Endpoint for one dry-run search with the staged draft. */
		const TEST_URL = "/api/web-search-diy/test";
		/** Endpoint that probes credential reference names without returning secret values. */
		const CREDENTIAL_STATUS_URL = "/api/web-search-diy/credential-status";
		//#endregion
		//#region src/client/http.ts
		/**
		* Browser-side JSON HTTP helpers shared by the configuration and observation
		* halves: one response-error shape and one place that builds request headers.
		*
		* @module dsh-web-search-diy/client/http
		*/
		/**
		* Parse a JSON response; a non-2xx response throws the server's `error` text
		* (or the status) instead of returning a failure body to the caller.
		*
		* @param response - one fetch response.
		* @returns the parsed body.
		*/
		async function readJsonResponse(response) {
			if (!response.ok) {
				let detail = `HTTP ${response.status}`;
				try {
					const body = await response.json();
					if (typeof body.error === "string" && body.error.length > 0) detail = body.error;
				} catch {}
				throw new Error(detail);
			}
			return await response.json();
		}
		/**
		* GET one JSON endpoint.
		*
		* @param url - absolute or root-relative endpoint URL.
		* @param signal - optional cancellation signal.
		* @returns the parsed body.
		*/
		async function getJson(url, signal) {
			return await readJsonResponse(await fetch(url, {
				headers: { accept: "application/json" },
				...signal !== void 0 ? { signal } : {}
			}));
		}
		/**
		* POST one JSON body and parse the JSON response.
		*
		* @param url - endpoint URL.
		* @param payload - JSON-serializable body.
		* @returns the parsed body.
		*/
		async function postJson(url, payload) {
			return await readJsonResponse(await fetch(url, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(payload)
			}));
		}
		//#endregion
		//#region src/client/field-meta.ts
		/**
		* Candidate tool types. Free input stays allowed: the host validates the string
		* and gateways ship their own tool names (e.g. `openrouter:web_search`).
		*/
		const SUGGESTED_TOOL_TYPES = [
			"web_search",
			"openrouter:web_search",
			"web_search_20250305",
			"web_search_20260209",
			"web_search_20260318"
		];
		/**
		* 自定义网关的搜索引擎取值：智谱、OpenRouter 与常见自建/第三方引擎放在一起，
		* 只作为候选；输入框仍接受任意值。智谱模板下留空时回落到 search_std（该接口必填）。
		*/
		const CUSTOM_SEARCH_ENGINES = [
			"search_std",
			"search_pro",
			"search_pro_sogou",
			"search_pro_quark",
			"auto",
			"native",
			"exa",
			"firecrawl",
			"parallel",
			"perplexity",
			"searxng",
			"google",
			"bing",
			"brave",
			"duckduckgo",
			"tavily"
		];
		/**
		* 自定义 Chat 的四个变体各自实际使用的搜索字段。保存时 Host 按并集校验，
		* 但 UI 只渲染当前变体相关的字段，避免在 OpenRouter 变体下误填智谱参数。
		*/
		const CHAT_VARIANT_FIELDS = {
			zhipu: [
				"searchEngine",
				"count",
				"searchRecencyFilter",
				"contentSize",
				"searchDomainFilter",
				"requireSearch",
				"searchPrompt",
				"reasoningEffort"
			],
			qwen: [
				"searchStrategy",
				"forcedSearch",
				"freshness",
				"assignedSiteList",
				"searchExtension",
				"promptIntervene"
			],
			openrouter: [
				"engine",
				"mode",
				"maxResults",
				"maxUses",
				"maxTotalResults",
				"searchContextSize",
				"maxCharacters",
				"userLocation",
				"allowedDomains",
				"excludedDomains",
				"xSearch"
			],
			"openai-search-model": []
		};
		/** 变体专属字段的并集；这些键只对声明它们的变体渲染。 */
		const CHAT_VARIANT_ONLY = new Set(Object.values(CHAT_VARIANT_FIELDS).flat());
		/** Fields folded into the advanced section. */
		const ADVANCED = /* @__PURE__ */ new Set([
			"toolType",
			"includeSources",
			"reasoningEffort",
			"thinking",
			"effort",
			"searchContextSize",
			"allowedDomains",
			"blockedDomains",
			"excludedDomains",
			"userLocation",
			"maxUses",
			"searchRecencyFilter",
			"contentSize",
			"searchDomainFilter",
			"requireSearch",
			"searchPrompt",
			"searchStrategy",
			"forcedSearch",
			"freshness",
			"assignedSiteList",
			"searchExtension",
			"promptIntervene",
			"engine",
			"mode",
			"maxResults",
			"maxTotalResults",
			"maxCharacters",
			"includeContent",
			"timeoutSeconds",
			"oriQuestion",
			"localization",
			"chatVariant",
			"digestEntries",
			"digestSnippetChars",
			"path",
			"queryField",
			"countField",
			"resultsPath",
			"urlField",
			"titleField",
			"snippetField",
			"dateField",
			"contentField",
			"externalWebAccess",
			"returnTokenBudget",
			"searchContentTypes",
			"imageMaxResults",
			"imageCaption",
			"responseInclusion",
			"xSearch"
		]);
		/** References seen on existing deployments that are not a vendor's default chain. */
		const EXTRA_CREDENTIAL_REFS = {
			deepseek: ["DEEPSEEK_API_SEARCH_KEY"],
			zhipu: ["ZAI_API_KEY"]
		};
		/** The default credential chain a catalog entry declares. */
		function chainOf(entry) {
			const chain = entry.defaults.apiKeyEnv;
			return Array.isArray(chain) ? chain.filter((ref) => typeof ref === "string" && ref.length > 0) : [];
		}
		/** Credential references for one vendor: catalog chains first, then deployment aliases. */
		function credentialRefsFor(catalog, vendor) {
			const refs = /* @__PURE__ */ new Set();
			for (const entry of catalog) {
				if (entry.vendor !== vendor || entry.support === "unsupported") continue;
				for (const ref of chainOf(entry)) refs.add(ref);
			}
			for (const ref of EXTRA_CREDENTIAL_REFS[vendor] ?? []) refs.add(ref);
			return [...refs];
		}
		/** Every reference the catalog declares plus aliases, for custom gateways. */
		function allCredentialRefs(catalog) {
			const refs = /* @__PURE__ */ new Set();
			for (const entry of catalog) for (const ref of chainOf(entry)) refs.add(ref);
			for (const extra of Object.values(EXTRA_CREDENTIAL_REFS)) for (const ref of extra) refs.add(ref);
			return [...refs];
		}
		//#endregion
		//#region src/client/draft.ts
		/**
		* Numeric fields must reach the host as JSON numbers; a blank entry stays blank so
		* the host sees the "clear this key" signal instead of storing 0.
		*/
		const wireValue = (spec, value) => spec?.kind === "positiveInt" && typeof value === "string" && /^\d+$/u.test(value.trim()) ? Number(value.trim()) : value;
		/** Normalize a stored bucket into staged values. */
		function toDraft(bucket) {
			const draft = {};
			if (typeof bucket !== "object" || bucket === null) return draft;
			for (const [key, value] of Object.entries(bucket)) draft[key] = typeof value === "boolean" ? value : String(value);
			return draft;
		}
		/**
		* Fill a draft from one template. Only keys this target actually declares are copied:
		* a template may carry another protocol's defaults (e.g. Zhipu's `contentSize` on a
		* search target), and staging those would make the host reject the whole save.
		*/
		function fillFromTemplate(template, fields) {
			const allowed = new Set(fields);
			const filled = {};
			if (template.chatVariant !== void 0 && allowed.has("chatVariant")) filled.chatVariant = template.chatVariant;
			if (template.toolType !== void 0 && allowed.has("toolType")) filled.toolType = template.toolType;
			for (const [key, raw] of Object.entries(template.defaults)) {
				if (!allowed.has(key)) continue;
				if (Array.isArray(raw)) {
					if (raw.length > 0) filled[key] = String(raw[0]);
				} else if (typeof raw === "boolean") filled[key] = raw;
				else if (raw !== void 0 && raw !== null) filled[key] = String(raw);
			}
			return filled;
		}
		/**
		* Seed a custom target from its first template. Used both when the user switches to a
		* custom target and when a saved selection already points at one without a bucket.
		* `template` itself is never staged: it is a fill action, not part of the configuration.
		*/
		function seedFromTemplate(next) {
			const template = next?.templates?.[0];
			if (next === void 0 || template === void 0) return {};
			return fillFromTemplate(template, next.fields);
		}
		/** Placeholder text for one field: its catalog default. */
		function defaultText(entry, key) {
			const value = entry?.defaults[key];
			if (Array.isArray(value)) return value.length > 0 ? String(value[0]) : "";
			if (typeof value === "boolean") return "";
			return value == null ? "" : String(value);
		}
		/** Current staged value; booleans fall back to the catalog default. */
		function stagedValue(draft, entry, key) {
			const value = draft[key];
			if (value !== void 0) return value;
			if (entry?.specs?.[key]?.kind === "boolean") return entry?.defaults[key] === true;
			return "";
		}
		//#endregion
		//#region src/client/labels.ts
		/** Protocol display order. */
		const PROTOCOLS = [
			"chat-completions",
			"responses",
			"anthropic-messages",
			"search"
		];
		/** Human label for a protocol. */
		function protocolLabel(t, protocol) {
			if (protocol === "chat-completions") return t("protocolChat");
			if (protocol === "responses") return t("protocolResponses");
			if (protocol === "anthropic-messages") return t("protocolAnthropic");
			return t("protocolSearch");
		}
		/** Human label for a vendor. */
		function vendorLabel(t, vendor) {
			const key = `vendor${vendor.slice(0, 1).toUpperCase()}${vendor.slice(1)}`;
			const label = t(key);
			return label === key ? vendor : label;
		}
		/** Support badge copy. */
		function supportLabel(t, support) {
			return t(support);
		}
		//#endregion
		//#region src/client/icons.tsx
		/** Path bodies per icon name. */
		function glyph(name) {
			switch (name) {
				case "sliders": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 7h10" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18 7h2" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "7",
						r: "2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 17h2" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 17h10" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "17",
						r: "2"
					})
				] });
				case "chart": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 4v15a1 1 0 0 0 1 1h15" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 15l3-4 3 2 5-6" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "15",
						r: "1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "11",
						cy: "11",
						r: "1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "14",
						cy: "13",
						r: "1"
					})
				] });
				case "list": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 6h12" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 12h12" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 18h12" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "4",
						cy: "6",
						r: "1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "4",
						cy: "12",
						r: "1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "4",
						cy: "18",
						r: "1"
					})
				] });
				case "database": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
						cx: "12",
						cy: "5.5",
						rx: "7.5",
						ry: "3"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" })
				] });
				case "search": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "10.5",
					cy: "10.5",
					r: "6.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15.5 15.5 21 21" })] });
				case "refresh": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 11a8 8 0 0 0-14.3-4.9L4 8" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 3v5h5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 13a8 8 0 0 0 14.3 4.9L20 16" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 21v-5h-5" })
				] });
				case "download": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3v12" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m7 10 5 5 5-5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" })
				] });
				case "upload": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 16V4" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m7 9 5-5 5 5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" })
				] });
				case "trash": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 7h16" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 7V4h6v3" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 7l1 13h10l1-13" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 11v5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M14 11v5" })
				] });
				case "check": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m5 12 4.5 4.5L19 7" });
				case "alert": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.3 4.2 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 9v5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "12",
						cy: "17.5",
						r: ".8"
					})
				] });
				case "eye": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "3"
				})] });
				case "eyeOff": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3 3l18 18" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.6 5.7c.46-.12.93-.2 1.4-.2 6 0 9.5 6.5 9.5 6.5a17.5 17.5 0 0 1-3.2 3.8M6.6 6.9A17.4 17.4 0 0 0 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.44 4.5-1.1" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9.9 9.9a3 3 0 0 0 4.2 4.2" })
				] });
				case "arrowRight": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 12h16" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m14 6 6 6-6 6" })] });
				case "chevronDown": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m6 9 6 6 6-6" });
				case "chevronRight": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m9 6 6 6-6 6" });
				case "globe": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "12",
						cy: "12",
						r: "8.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
						cx: "12",
						cy: "12",
						rx: "3.8",
						ry: "8.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.5 12h17" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.8 7.5h14.4" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4.8 16.5h14.4" })
				] });
				case "key": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "15",
						r: "4.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m11.5 11.5 8-8" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M17 6l2 2" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M14 9l2 2" })
				] });
				case "x": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 6l12 12" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18 6 6 18" })] });
				case "sparkle": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" });
				case "clock": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "8.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 7.5V12l3 2" })] });
				case "layers": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m12 3 9 5-9 5-9-5 9-5Z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m3 12.5 9 5 9-5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m3 17 9 5 9-5" })
				] });
			}
		}
		/** Small inline icon. */
		function Icon({ name, size = 16, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.7,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				className,
				children: glyph(name)
			});
		}
		/**
		* Sidebar panel icon (`sidebar.panellist`): monochrome 16-grid version of the
		* plugin artwork (globe seen through a magnifier). The host colors it with
		* `currentColor` for resting / hover / active states.
		*/
		function PanelIcon({ size = 16, active }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				"aria-hidden": "true",
				style: { opacity: active === false ? .88 : 1 },
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					strokeWidth: "1.25",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: "7",
							cy: "7",
							r: "4.4"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
							cx: "7",
							cy: "7",
							rx: "1.9",
							ry: "4.4"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2.6 7H11.4" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.3 4.9Q7 4.5 10.7 4.9" }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.3 9.1Q7 9.5 10.7 9.1" })
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M10.2 10.2 13.8 13.8",
					strokeWidth: "1.8",
					strokeLinecap: "round"
				})]
			});
		}
		/** Plugin brand artwork, identical geometry to root `icon.svg`. */
		function PluginMark({ size = 32 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 36 36",
				fill: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("linearGradient", {
					id: "dwsd-brand-globe",
					x1: "15.4",
					y1: "6.4",
					x2: "15.4",
					y2: "24",
					gradientUnits: "userSpaceOnUse",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("stop", { stopColor: "#7AA0FF" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#5279F4"
					})]
				}) }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
					transform: "translate(18 18) scale(1.1) translate(-18.75 -18.65)",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
						stroke: "url(#dwsd-brand-globe)",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
								cx: "15.4",
								cy: "15.2",
								r: "8.8",
								strokeWidth: "2"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
								cx: "15.4",
								cy: "15.2",
								rx: "3.9",
								ry: "8.8",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M6.6 15.2H24.2",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M7.7 11.1Q15.4 10.45 23.1 11.1",
								strokeWidth: "1.6"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
								d: "M7.7 19.3Q15.4 19.95 23.1 19.3",
								strokeWidth: "1.6"
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M23.1 22.9 29.2 29",
						stroke: "#5279F4",
						strokeWidth: "3.4",
						strokeLinecap: "round"
					})]
				})]
			});
		}
		/** Brand-tinted monogram colors for vendor cards (readable in both light and dark themes). */
		const VENDOR_HUES = {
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
		const VENDOR_MONOGRAMS = {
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
		function VendorBadge({ vendor, size = 30 }) {
			const color = VENDOR_HUES[vendor] ?? "#5279f4";
			const text = VENDOR_MONOGRAMS[vendor] ?? vendor.slice(0, 2).toUpperCase();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dwsd-vendorBadge",
				"aria-hidden": "true",
				style: {
					width: size,
					height: size,
					color,
					background: `color-mix(in srgb, ${color} 12%, transparent)`,
					borderColor: `color-mix(in srgb, ${color} 24%, transparent)`
				},
				children: text
			});
		}
		//#endregion
		//#region src/client/fields.tsx
		/**
		* Field controls: text, combo, enumerated choice, switch, one-shot picker and
		* the write-only credential input with a reveal toggle. Presentational only —
		* state lives in the page, except transient UI affordances (dropdown/reveal).
		*/
		/** One settings field: label, control, hint. */
		function ValueField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-head",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dwsd-label",
							htmlFor: props.id,
							children: props.label
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id: props.id,
						className: props.invalid ? "dwsd-input dwsd-inputInvalid" : "dwsd-input",
						type: "text",
						...props.numeric === true ? { inputMode: "numeric" } : {},
						...props.invalid ? { "aria-invalid": true } : {},
						value: props.text,
						placeholder: props.placeholder ?? "",
						spellCheck: false,
						autoComplete: "off",
						disabled: props.disabled,
						onChange: (event) => {
							props.onEdit(event.target.value);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: props.invalid ? "dwsd-invalid" : "dwsd-hint",
						children: props.invalid ? props.invalidLabel : props.hint
					})
				]
			});
		}
		/** A write-only credential control with an eye button to check what was typed. */
		function SecretField(props) {
			const [visible, setVisible] = react.useState(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dwsd-label",
							htmlFor: props.id,
							children: props.label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-badges",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: props.configured ? "dwsd-badge dwsd-badgeOk" : "dwsd-badgeMuted",
								children: props.stateLabel
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-secretWrap",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: props.id,
							className: "dwsd-input dwsd-secretInput",
							type: visible ? "text" : "password",
							autoComplete: "off",
							placeholder: props.configured ? "••••••••••••" : void 0,
							value: props.text,
							disabled: props.disabled,
							onChange: (event) => {
								props.onEdit(event.target.value);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dwsd-secretToggle",
							"aria-label": props.toggleLabel ?? props.label,
							title: props.toggleLabel ?? props.label,
							onClick: () => {
								setVisible(!visible);
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								name: visible ? "eyeOff" : "eye",
								size: 15
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-hint",
						children: props.hint
					})
				]
			});
		}
		/**
		* A text field with an explicit dropdown: the button always lists every candidate
		* (datalist filters by the current text, which makes a prefilled field look like it
		* has one option), while the input still accepts free text.
		*/
		function ComboField(props) {
			const [open, setOpen] = react.useState(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-head",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dwsd-label",
							htmlFor: props.id,
							children: props.label
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-combo",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: props.id,
								className: props.invalid === true ? "dwsd-input dwsd-inputInvalid" : "dwsd-input",
								type: "text",
								...props.invalid === true ? { "aria-invalid": true } : {},
								value: props.text,
								placeholder: props.placeholder ?? "",
								spellCheck: false,
								autoComplete: "off",
								onChange: (event) => {
									const next = event.target.value;
									props.onEdit(next);
									/** 清空时展开候选，正常输入时收起，避免遮挡。 */
									setOpen(next === "");
								},
								onKeyDown: (event) => {
									if (event.key === "Escape") {
										setOpen(false);
										return;
									}
									if (event.key === "ArrowDown" && open === false && props.options.length > 0) {
										setOpen(true);
										return;
									}
									if (event.key !== "ArrowDown") setOpen(false);
								},
								onBlur: () => {
									setOpen(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-comboToggle",
								onMouseDown: (event) => {
									event.preventDefault();
								},
								"aria-label": props.label,
								"aria-expanded": open,
								onClick: () => {
									setOpen(!open);
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "chevronDown",
									size: 14
								})
							}),
							open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: "dwsd-comboList",
								children: props.options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onMouseDown: (event) => {
										event.preventDefault();
									},
									onClick: () => {
										props.onEdit(option);
										setOpen(false);
									},
									children: option
								}) }, option))
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: props.invalid === true ? "dwsd-invalid" : "dwsd-hint",
						children: props.invalid === true ? props.invalidLabel : props.hint
					})
				]
			});
		}
		/** An enumerated-choice control rendered as compact selectable pills. */
		function ChoiceField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-head",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-label",
							children: props.label
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-pillGroup",
						role: "radiogroup",
						"aria-label": props.label,
						children: props.options.map((option) => {
							const selected = props.value === option.value;
							const disabled = props.disabled === true || option.disabled === true;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: [
									"dwsd-pill",
									selected ? "dwsd-pillOn" : "",
									disabled ? "dwsd-pillDisabled" : ""
								].filter(Boolean).join(" "),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "dwsd-pillInput",
									id: `${props.id}-${option.value === "" ? "empty" : option.value}`,
									type: "radio",
									name: props.id,
									value: option.value,
									checked: selected,
									disabled,
									onChange: () => {
										props.onEdit(option.value);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: option.label })]
							}, option.value);
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-hint",
						children: props.hint
					})
				]
			});
		}
		/** A one-shot action picker: the selection applies and resets to the placeholder. */
		function SelectField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-head",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "dwsd-label",
							htmlFor: props.id,
							children: props.label
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						id: props.id,
						className: "dwsd-input",
						value: props.value,
						onChange: (event) => {
							props.onChange(event.target.value);
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: "",
							disabled: true,
							children: props.placeholder
						}), props.options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: option.value,
							children: option.label
						}, option.value))]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-hint",
						children: props.hint
					})
				]
			});
		}
		/** A boolean control shaped like a clean card row with a toggle switch. */
		function SwitchField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-field",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-switchRow",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-label",
						children: props.label
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": props.checked,
						className: props.checked ? "dwsd-switch dwsd-switchOn" : "dwsd-switch",
						disabled: props.disabled,
						onClick: () => {
							props.onEdit(!props.checked);
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dwsd-thumb" })
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dwsd-hint",
					children: props.hint
				})]
			});
		}
		//#endregion
		//#region src/client/page.tsx
		/**
		* 搜索设置页：搜索方式卡片 → 协议分段 → 厂商卡片网格 → 基础参数两列网格 →
		* 凭据与密钥卡 → 高级参数折叠卡，底部吸底操作栏（测试连接 / 放弃 / 保存）与
		* 富测试结果卡片。
		*
		* 字段与值域完全由 Host 下发的 `catalog`（`fields` / `specs` / `defaults` / `templates`）
		* 驱动；`buildConfigPatch` 仍是保存时的权威校验。
		*/
		/** DOM id prefix for every control the page renders. */
		const ID_PREFIX = "plugin-config-web-search-diy-";
		/** Target id reduced to a DOM-safe slug. */
		const slugOf = (targetId) => targetId.replace(/[^a-z0-9]+/gu, "-");
		/** Staged-draft equality that ignores key order but compares every value. */
		function sameDraft(left, right) {
			const keys = Object.keys(left);
			if (keys.length !== Object.keys(right).length) return false;
			return keys.every((key) => right[key] === left[key]);
		}
		/** The host's credential-reference grammar; the host re-checks it on save. */
		const REF_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/u;
		/** Long-form fields that deserve a full-width row in the two-column form grid. */
		const WIDE_FIELDS = /* @__PURE__ */ new Set([
			"baseURL",
			"searchPrompt",
			"allowedDomains",
			"blockedDomains",
			"excludedDomains",
			"searchDomainFilter",
			"assignedSiteList",
			"searchExtension",
			"xSearch"
		]);
		/** Whether one staged value violates the spec the host projected for its field. */
		function specInvalid(spec, value) {
			if (spec === void 0) return false;
			const text = typeof value === "string" ? value : "";
			/** A blank entry is the host's "clear this key" signal, never an error. */
			if (text.length === 0) return false;
			switch (spec.kind) {
				case "positiveInt": {
					if (!/^\d+$/u.test(text)) return true;
					const numeric = Number(text);
					return numeric < 1 || spec.max !== void 0 && numeric > spec.max;
				}
				case "refName": return !REF_NAME.test(text);
				case "json": try {
					const parsed = JSON.parse(text);
					return typeof parsed !== "object" || parsed === null || Array.isArray(parsed);
				} catch {
					return true;
				}
				default: return false;
			}
		}
		/** The full configuration page. */
		function ConfigPage({ t, onSaved, onOpenObs }) {
			const [snapshot, setSnapshot] = react.useState(null);
			const [failed, setFailed] = react.useState(null);
			const [saving, setSaving] = react.useState(false);
			const [apiKey, setApiKey] = react.useState("");
			const [testing, setTesting] = react.useState(false);
			const [testResult, setTestResult] = react.useState(null);
			const [savedNotice, setSavedNotice] = react.useState(false);
			/** 加载前占位：与 Host 默认 target（DeepSeek 纯工具搜索）一致，GET 返回后以服务端选择为准。 */
			const [shape, setShape] = react.useState("standalone");
			const [vendor, setVendor] = react.useState("deepseek");
			const [protocol, setProtocol] = react.useState("search");
			const [drafts, setDrafts] = react.useState({});
			const [baseline, setBaseline] = react.useState({});
			/** 模板是一次性填充动作：`lastTemplate` 只用于 placeholder 提示，不进入配置。 */
			const [lastTemplate, setLastTemplate] = react.useState(null);
			/** 已保存过配置时，切模板先要求确认，避免静默覆盖。 */
			const [pendingTemplate, setPendingTemplate] = react.useState(null);
			/** 凭据探测：引用名 → 是否已配置；`probeNonce` 在保存后递增以重新探测。 */
			const [probeMap, setProbeMap] = react.useState(null);
			const [probeNonce, setProbeNonce] = react.useState(0);
			/** Aborts an in-flight snapshot request when the page unmounts or a reload supersedes it. */
			const loadAbort = react.useRef(null);
			const savedTimer = react.useRef(null);
			/** Load the host snapshot and stage every saved target. */
			const load = react.useCallback(async () => {
				loadAbort.current?.abort();
				const controller = new AbortController();
				loadAbort.current = controller;
				try {
					const data = await getJson(CONFIG_URL, controller.signal);
					const staged = {};
					for (const [id, bucket] of Object.entries(data.targets ?? {})) staged[id] = toDraft(bucket);
					const selection = data.selection ?? {
						vendor: "deepseek",
						protocol: "search"
					};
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
				load();
				/** Drop the in-flight request when unmounting; its setState would be pointless. */
				return () => {
					loadAbort.current?.abort();
				};
			}, [load]);
			react.useEffect(() => () => {
				if (savedTimer.current !== null) clearTimeout(savedTimer.current);
			}, []);
			const catalog = snapshot?.catalog ?? [];
			const currentId = `${vendor}/${protocol}`;
			const entry = catalog.find((item) => item.id === currentId);
			const customCredential = vendor === "custom";
			/** Effective credential chain for the current draft: explicit ref name, else the catalog default chain. */
			const effectiveChain = react.useMemo(() => {
				const raw = draftRawEnv(drafts[currentId]);
				if (typeof raw === "string" && raw.trim().length > 0) return [raw.trim()];
				const defaults = entry !== void 0 ? chainOf(entry) : [];
				if (defaults.length > 0) return defaults;
				return vendor.length > 0 ? credentialRefsFor(catalog, vendor).slice(0, 1) : [];
			}, [
				drafts,
				currentId,
				entry,
				vendor,
				catalog
			]);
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
					postJson(CREDENTIAL_STATUS_URL, { refs }).then((body) => {
						if (!controller.signal.aborted && body.configured !== void 0) setProbeMap(body.configured);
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
			if (snapshot === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-stateBox",
				children: [failed !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dwsd-failed",
					role: "alert",
					children: failed
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dwsd-status",
					children: t("loading")
				}), failed !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dwsd-btn",
					onClick: () => {
						load();
					},
					children: t("obsRetry")
				}) : null]
			});
			const shapeProtocols = PROTOCOLS.filter((value) => catalog.some((item) => item.kind === shape && item.protocol === value));
			const vendorEntries = catalog.filter((item) => item.kind === shape && item.protocol === protocol && item.support !== "unsupported");
			/** 折叠区只列当前形态下不可用的组合：内置协议与纯工具的原因分开呈现。 */
			const unsupportedEntries = catalog.filter((item) => item.support === "unsupported" && item.kind === shape);
			const currentSlug = slugOf(currentId);
			const savedDraft = baseline[currentId] ?? {};
			const draft = drafts[currentId] ?? savedDraft;
			const dirty = vendor !== snapshot.selection.vendor || protocol !== snapshot.selection.protocol || !sameDraft(draft, savedDraft) || apiKey.length > 0;
			const savedSelectionId = `${snapshot.selection.vendor}/${snapshot.selection.protocol}`;
			const savedSelectionEntry = catalog.find((item) => item.id === savedSelectionId);
			const savedSelectionLabel = savedSelectionEntry !== void 0 ? `${vendorLabel(t, savedSelectionEntry.vendor)} · ${protocolLabel(t, savedSelectionEntry.protocol)}` : savedSelectionId;
			const fallbackConfigured = snapshot.credentials?.[vendor] ?? snapshot.keyConfigured;
			const chainProbed = effectiveChain.length > 0 && probeMap !== null && effectiveChain.every((ref) => ref in probeMap);
			const credentialConfigured = chainProbed ? effectiveChain.some((ref) => probeMap?.[ref] === true) : customCredential ? false : fallbackConfigured;
			const credentialLabel = effectiveChain.length === 0 ? t("apiKeyByReference") : chainProbed || !customCredential ? credentialConfigured ? t("apiKeySet") : t("apiKeyUnset") : t("apiKeyByReference");
			const chainText = effectiveChain.length > 0 ? effectiveChain.join(" → ") : t("apiKeyByReference");
			/** Switch shape, landing on that shape's default target when the host declares one. */
			const chooseShape = (next) => {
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
				const fallback = catalog.find((item) => item.kind === next && item.protocol === keep && item.support === "full") ?? catalog.find((item) => item.kind === next && item.protocol === keep && item.support !== "unsupported");
				if (fallback !== void 0) setVendor(fallback.vendor);
			};
			/** Switch protocol, moving to a vendor that supports it when needed. */
			const chooseProtocol = (next) => {
				setProtocol(next);
				setApiKey("");
				setTestResult(null);
				setSavedNotice(false);
				setLastTemplate(null);
				setPendingTemplate(null);
				if (catalog.some((item) => item.vendor === vendor && item.protocol === next)) return;
				const fallback = catalog.find((item) => item.kind === shape && item.protocol === next && item.support === "full") ?? catalog.find((item) => item.kind === shape && item.protocol === next && item.support !== "unsupported");
				if (fallback !== void 0) setVendor(fallback.vendor);
			};
			/** Choose a vendor card under the current shape & protocol. */
			const chooseVendor = (nextVendor) => {
				const nextId = `${nextVendor}/${protocol}`;
				const next = catalog.find((item) => item.id === nextId);
				setVendor(nextVendor);
				setApiKey("");
				setTestResult(null);
				setSavedNotice(false);
				setLastTemplate(null);
				setPendingTemplate(null);
				setDrafts((current) => current[nextId] !== void 0 ? current : {
					...current,
					[nextId]: seededDraft(next)
				});
			};
			/** Switch back to the currently active selection without losing other staged buckets. */
			const returnToActive = () => {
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
			const seededDraft = (next) => next === void 0 || Object.keys(baseline[next.id] ?? {}).length > 0 ? {} : seedFromTemplate(next);
			/** Stage one field on the current target. */
			const edit = (key, value) => {
				setSavedNotice(false);
				/** 切换自定义 Chat 的变体时清掉上一个变体的专属字段，避免保存无用参数。 */
				if (key === "chatVariant" && entry?.support === "custom" && entry.protocol === "chat-completions") {
					const allowed = new Set(CHAT_VARIANT_FIELDS[String(value)] ?? []);
					const next = {};
					for (const [k, v] of Object.entries(draft)) if (!CHAT_VARIANT_ONLY.has(k) || allowed.has(k)) next[k] = v;
					next[key] = value;
					setDrafts((current) => ({
						...current,
						[currentId]: next
					}));
					return;
				}
				setDrafts((current) => ({
					...current,
					[currentId]: {
						...draft,
						[key]: value
					}
				}));
			};
			/** Discard staged edits and return to the saved selection. */
			const discard = () => {
				setDrafts((current) => ({
					...current,
					[currentId]: savedDraft
				}));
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
			const stagedPayload = () => {
				const payload = {
					vendor,
					protocol
				};
				for (const [key, value] of Object.entries(draft)) payload[key] = wireValue(entry?.specs?.[key], value);
				return payload;
			};
			/** Run one minimal search with the staged draft (and unsaved key if typed); nothing is persisted. */
			const test = async () => {
				setTesting(true);
				setTestResult(null);
				setFailed(null);
				const payload = stagedPayload();
				if (apiKey.length > 0) payload.apiKey = apiKey;
				const testedTarget = `${vendor}/${protocol}`;
				try {
					const data = await postJson(TEST_URL, payload);
					const ms = data.latencyMs ?? 0;
					if (data.ok === true) {
						const count = data.sourceCount ?? 0;
						/** 0 来源按该组合的预期来源质量分级：设计上不返回、可能未执行、或应检查配置。 */
						const summary = count > 0 ? `${t("testOk")} · ${count} ${t("testSources")} · ${ms}ms` : data.sourceQuality === "none" ? `${t("testOk")} · ${t("testNoSourcesByDesign")} · ${ms}ms` : data.sourceQuality === "partial" ? `${t("testOk")} · ${t("testNoSourcesPartial")} · ${ms}ms` : `${t("testOk")} · ${t("testNoSourcesFull")} · ${ms}ms`;
						const warn = count === 0 && data.sourceQuality !== "none";
						setTestResult({
							ok: true,
							warn,
							summary: `${summary}${data.degraded === true ? ` · ${t("testDegraded")}` : ""}`,
							...typeof data.contentPreview === "string" && data.contentPreview.trim().length > 0 ? { preview: data.contentPreview } : {},
							targetId: testedTarget
						});
					} else setTestResult({
						ok: false,
						warn: true,
						summary: `${t("testFailed")}${data.error !== void 0 ? `: ${data.error}` : ""}`,
						targetId: testedTarget
					});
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
			const save = async () => {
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
					}, 3e3);
					onSaved?.();
				} catch (error) {
					setFailed(error instanceof Error ? error.message : String(error));
				} finally {
					setSaving(false);
				}
			};
			/** Localized field label; falls back to the raw key when untranslated. */
			const labelOf = (key) => {
				const translated = t(`field_${key}`);
				return translated === `field_${key}` ? key : translated;
			};
			/** Apply a custom target's template: rebuild the draft from that template, never leaking the previous one's values. */
			const applyTemplate = (templateId) => {
				const template = entry?.templates?.find((item) => item.id === templateId);
				if (template === void 0) return;
				/** 只填该 target 声明的字段；`template` 本身不进入草稿，保存时也不会提交。 */
				const next = fillFromTemplate(template, entry?.fields ?? []);
				setDrafts((current) => ({
					...current,
					[currentId]: next
				}));
				setLastTemplate(template.label);
				setTestResult(null);
				setSavedNotice(false);
			};
			/** 选模板：有已保存配置时先确认，否则直接填充。 */
			const chooseTemplate = (templateId) => {
				const template = entry?.templates?.find((item) => item.id === templateId);
				if (template === void 0) return;
				if (snapshot.targets?.[currentId] !== void 0) {
					setPendingTemplate({
						id: template.id,
						label: template.label
					});
					return;
				}
				applyTemplate(template.id);
			};
			const confirmTemplate = () => {
				if (pendingTemplate === null) return;
				applyTemplate(pendingTemplate.id);
				setPendingTemplate(null);
			};
			/** 重置回该 target 已保存的配置（没有保存过则清空）。 */
			const resetToSaved = () => {
				setDrafts((current) => ({
					...current,
					[currentId]: savedDraft
				}));
				setLastTemplate(null);
				setPendingTemplate(null);
				setTestResult(null);
				setSavedNotice(false);
			};
			/** Localized error copy for one spec; only the kinds that can be invalid are listed. */
			const invalidLabelOf = (spec) => {
				if (spec?.kind === "positiveInt") return spec.max !== void 0 ? t("invalidRange").replace("{max}", String(spec.max)) : t("invalidPositive");
				if (spec?.kind === "refName") return t("invalidRefName");
				if (spec?.kind === "json") return t("invalidJson");
				return t("invalidPositive");
			};
			/** Whether one staged field currently violates its spec. */
			const invalidOf = (key) => specInvalid(entry?.specs?.[key], stagedValue(draft, entry, key));
			/** Render one field by the spec the host declares for it. */
			const renderField = (key) => {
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
					const options = entry?.vendor === "custom" ? allCredentialRefs(catalog) : credentialRefsFor(catalog, entry?.vendor ?? "");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ComboField, {
						id,
						label: labelOf(key),
						hint,
						text: current,
						options: options.length > 0 ? options : allCredentialRefs(catalog),
						invalid,
						invalidLabel,
						onEdit: (next) => {
							edit(key, next);
						}
					}, key);
				}
				if (key === "toolType") {
					const raw = draft[key];
					const current = raw === void 0 ? defaultText(entry, key) : String(raw);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ComboField, {
						id,
						label: labelOf(key),
						hint,
						text: current,
						options: SUGGESTED_TOOL_TYPES,
						onEdit: (next) => {
							edit(key, next);
						}
					}, key);
				}
				if (key === "searchEngine" && entry?.support === "custom") {
					/** 自定义网关的引擎名不统一：候选只做提示，允许自由输入，留空不发送。 */
					const raw = draft[key];
					const current = raw === void 0 ? defaultText(entry, key) : String(raw);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ComboField, {
						id,
						label: labelOf(key),
						hint: t("hint_searchEngineCustom"),
						text: current,
						options: CUSTOM_SEARCH_ENGINES,
						onEdit: (next) => {
							edit(key, next);
						}
					}, key);
				}
				if (spec?.kind === "boolean") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SwitchField, {
					id,
					label: labelOf(key),
					hint,
					checked: value === true,
					onEdit: (checked) => {
						edit(key, checked);
					}
				}, key);
				if (spec?.kind === "enum") {
					const options = spec.values.map((option) => {
						const labelKey = `opt_${key}_${option === "" ? "empty" : option}`;
						const label = t(labelKey);
						return {
							value: option,
							label: label === labelKey ? option.length > 0 ? option : "—" : label
						};
					});
					const current = String(value) === "" ? defaultText(entry, key) : String(value);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChoiceField, {
						id,
						label: labelOf(key),
						hint,
						value: current,
						options,
						onEdit: (next) => {
							edit(key, next);
						}
					}, key);
				}
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ValueField, {
					id,
					label: labelOf(key),
					hint,
					text: String(value),
					placeholder,
					numeric: spec?.kind === "positiveInt",
					invalid,
					invalidLabel,
					disabled: key === "model" && entry?.modelLocked === true,
					onEdit: (next) => {
						edit(key, next);
					}
				}, key);
			};
			const chatVariant = String(stagedValue(draft, entry, "chatVariant") || entry?.defaults.chatVariant || "zhipu");
			const variantFields = entry?.support === "custom" && entry.protocol === "chat-completions" ? new Set(CHAT_VARIANT_FIELDS[chatVariant] ?? []) : void 0;
			/** `chatVariant` 由模板决定并随配置保存，但不作为用户可选项展示。 */
			const fields = (entry?.fields ?? []).filter((key) => key !== "template" && key !== "chatVariant" && (variantFields === void 0 || !CHAT_VARIANT_ONLY.has(key) || variantFields.has(key)));
			/** `apiKeyEnv` 与直接写入的 `apiKey` 统一放进「凭据与密钥」卡片，不再散落两处。 */
			const basic = fields.filter((key) => !ADVANCED.has(key) && key !== "apiKeyEnv");
			const advanced = fields.filter((key) => ADVANCED.has(key));
			const advancedConfigured = advanced.filter((key) => draft[key] !== void 0 && draft[key] !== "").length;
			/** A staged value the host would reject: saving it can only fail, so the button waits. */
			const hasInvalid = fields.some((key) => invalidOf(key));
			const wrapGridField = (key) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: WIDE_FIELDS.has(key) ? "dwsd-span2" : void 0,
				children: renderField(key)
			}, key);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-body",
				children: [
					currentId !== savedSelectionId ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-contextBanner",
						role: "status",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dwsd-contextBannerIcon",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "sparkle",
									size: 15
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-contextBannerText",
								children: t("browsingOther").replace("{active}", savedSelectionLabel)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-btn dwsd-btnSmall",
								onClick: returnToActive,
								children: t("backToActive")
							})
						]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-panel",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-panelHead",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "dwsd-panelTitle",
								children: t("shape")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-panelDesc",
								children: t("description")
							})] })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-shapeGrid",
							role: "radiogroup",
							"aria-label": t("shape"),
							children: ["in-protocol", "standalone"].map((value) => {
								const selected = shape === value;
								const isActiveShape = (savedSelectionEntry?.kind ?? (snapshot.selection.protocol === "search" ? "standalone" : "in-protocol")) === value;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: selected ? "dwsd-shapeCard dwsd-shapeCardOn" : "dwsd-shapeCard",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											id: `${ID_PREFIX}shape-${value}`,
											className: "dwsd-radioNative",
											type: "radio",
											name: `${ID_PREFIX}shape`,
											value,
											checked: selected,
											onChange: () => {
												chooseShape(value);
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: selected ? "dwsd-shapeIcon dwsd-shapeIconOn" : "dwsd-shapeIcon",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
												name: value === "in-protocol" ? "sparkle" : "globe",
												size: 20
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dwsd-shapeText",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dwsd-shapeTitleRow",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dwsd-shapeTitle",
													children: value === "in-protocol" ? t("shapeInProtocol") : t("shapeStandalone")
												}), isActiveShape ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dwsd-tag dwsd-tagBrand",
													children: t("activeBadge")
												}) : null]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dwsd-shapeDesc",
												children: value === "in-protocol" ? t("shapeInProtocolDesc") : t("shapeStandaloneDesc")
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: selected ? "dwsd-radioDot dwsd-radioDotOn" : "dwsd-radioDot",
											"aria-hidden": "true"
										})
									]
								}, value);
							})
						})]
					}),
					shapeProtocols.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-panel",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-panelHead",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "dwsd-panelTitle",
								children: t("protocol")
							}) })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-segBar",
							role: "radiogroup",
							"aria-label": t("protocol"),
							children: shapeProtocols.map((value) => {
								const selected = protocol === value;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: selected ? "dwsd-segItem dwsd-segItemOn" : "dwsd-segItem",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: `${ID_PREFIX}protocol-${value}`,
										className: "dwsd-radioNative",
										type: "radio",
										name: `${ID_PREFIX}protocol`,
										value,
										checked: selected,
										onChange: () => {
											chooseProtocol(value);
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: protocolLabel(t, value) })]
								}, value);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-panel",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-panelHead",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-panelTitle",
									children: t("vendor")
								}) }), entry !== void 0 && entry.docs.startsWith("https://") ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
									className: "dwsd-docLink",
									href: entry.docs,
									target: "_blank",
									rel: "noopener noreferrer",
									children: [t("docsLink"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
										name: "arrowRight",
										size: 13
									})]
								}) : null]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-vendorGrid",
								role: "radiogroup",
								"aria-label": t("vendor"),
								children: vendorEntries.map((item) => {
									const selected = vendor === item.vendor;
									const isCurrent = item.id === savedSelectionId;
									const hasSaved = snapshot.targets?.[item.id] !== void 0;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: selected ? "dwsd-vendorCard dwsd-vendorCardOn" : "dwsd-vendorCard",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												id: `${ID_PREFIX}vendor-${item.vendor}`,
												className: "dwsd-radioNative",
												type: "radio",
												name: `${ID_PREFIX}vendor`,
												value: item.vendor,
												checked: selected,
												onChange: () => {
													chooseVendor(item.vendor);
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dwsd-vendorTop",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(VendorBadge, {
													vendor: item.vendor,
													size: 32
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "dwsd-vendorTags",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: `dwsd-tag dwsd-tag-${item.support}`,
														children: supportLabel(t, item.support)
													}), isCurrent ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-tag dwsd-tagBrand",
														children: t("activeBadge")
													}) : null]
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dwsd-vendorNameRow",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dwsd-vendorName",
													children: vendorLabel(t, item.vendor)
												}), hasSaved ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dwsd-savedDot",
													title: t("savedTargetBadge"),
													"aria-label": t("savedTargetBadge")
												}) : null]
											}),
											item.support === "degraded" && item.reason.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dwsd-vendorReason",
												children: item.reason
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dwsd-vendorMeta",
												children: item.id
											})
										]
									}, item.id);
								})
							}),
							unsupportedEntries.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
								className: "dwsd-subDetails",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
									t("unsupportedVendors"),
									" (",
									unsupportedEntries.length,
									")"
								] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dwsd-subDetailsBody",
									children: unsupportedEntries.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
										className: "dwsd-notice",
										children: [
											vendorLabel(t, item.vendor),
											" · ",
											protocolLabel(t, item.protocol),
											" — ",
											item.reason
										]
									}, item.id))
								})]
							}) : null,
							entry?.support === "custom" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-callout",
								role: "note",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "alert",
									size: 15
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("customNotice") })]
							}) : null,
							entry?.templates !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-templateBox",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dwsd-templateRow",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dwsd-templateSelect",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectField, {
												id: `${ID_PREFIX}${currentSlug}-template`,
												label: t("fillFromTemplate"),
												hint: t("templateFillHint"),
												value: "",
												placeholder: lastTemplate === null ? t("templatePlaceholder") : t("templateUsed").replace("{name}", lastTemplate),
												options: entry.templates.map((item) => ({
													value: item.id,
													label: item.label
												})),
												onChange: (next) => {
													chooseTemplate(next);
												}
											})
										}), snapshot.targets?.[currentId] !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dwsd-btn dwsd-discard dwsd-templateReset",
											onClick: resetToSaved,
											children: t("resetToSaved")
										}) : null]
									}),
									entry.templates.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dwsd-templateChips",
										children: entry.templates.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: lastTemplate === item.label ? "dwsd-chip dwsd-chipOn" : "dwsd-chip",
											onClick: () => {
												chooseTemplate(item.id);
											},
											children: item.label
										}, item.id))
									}) : null,
									pendingTemplate !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dwsd-confirmBox",
										role: "alert",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-confirmText",
											children: t("templateOverwrite").replace("{name}", pendingTemplate.label)
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dwsd-confirmActions",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dwsd-btn dwsd-btnPrimary dwsd-discard",
												onClick: confirmTemplate,
												children: t("templateApply")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dwsd-btn dwsd-discard",
												onClick: () => {
													setPendingTemplate(null);
												},
												children: t("templateCancel")
											})]
										})]
									}) : null
								]
							}) : null
						]
					}),
					entry !== void 0 && entry.support !== "unsupported" && basic.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-panel",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-panelHead",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "dwsd-panelTitle",
								children: t("basicSection")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-panelDesc",
								children: t("basicSectionDesc")
							})] })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-formGrid",
							children: basic.map(wrapGridField)
						})]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-panel",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-panelHead",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-titleWithIcon",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-panelIcon",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
											name: "key",
											size: 16
										})
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
										className: "dwsd-panelTitle",
										children: t("credentialSection")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dwsd-panelDesc",
										children: t("credentialSectionDesc")
									})] })]
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-credGrid",
								children: [fields.includes("apiKeyEnv") ? renderField("apiKeyEnv") : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SecretField, {
									id: `${ID_PREFIX}api-key`,
									label: t("apiKey"),
									hint: t("apiKeyHint"),
									text: apiKey,
									configured: credentialConfigured,
									stateLabel: credentialLabel,
									toggleLabel: t("toggleKeyVisibility"),
									disabled: entry?.support === "unsupported",
									onEdit: (next) => {
										setApiKey(next);
										setSavedNotice(false);
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-refChainRow",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-refChainLabel",
										children: [t("refChainLabel"), ":"]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
										className: "dwsd-refChainValue",
										children: chainText
									}),
									apiKey.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-tag dwsd-tagWarn",
										children: t("testUsesNewKey")
									}) : null
								]
							})
						]
					}),
					entry !== void 0 && entry.support !== "unsupported" && advanced.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
						className: "dwsd-panel dwsd-advanced",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", {
							className: "dwsd-advancedSummary",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-advancedChevron",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
										name: "chevronRight",
										size: 16
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dwsd-advancedTitleWrap",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-panelTitle",
										children: t("advanced")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-panelDesc",
										children: t("advancedDesc")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dwsd-advancedBadges",
									children: [advancedConfigured > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-tag dwsd-tagBrand",
										children: t("advancedConfigured").replace("{count}", String(advancedConfigured))
									}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-tag",
										children: t("advancedCount").replace("{count}", String(advanced.length))
									})]
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-advancedBody",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-formGrid",
								children: advanced.map(wrapGridField)
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-bottomDock",
						children: [
							testResult !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: `dwsd-testCard ${testResult.ok && !testResult.warn ? "dwsd-testOk" : "dwsd-testWarn"}`,
								role: "status",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-testHead",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-testIcon",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
												name: testResult.ok && !testResult.warn ? "check" : "alert",
												size: 16
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-testSummary",
											children: testResult.summary
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
											className: "dwsd-testTarget",
											children: testResult.targetId
										})
									]
								}), testResult.preview !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
									className: "dwsd-testPreview",
									children: testResult.preview
								}) : null]
							}) : null,
							failed !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-failed",
								role: "alert",
								children: failed
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-actionBar",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-actionStatus",
									children: [dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-dirtyPill",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-dirtyDot",
											"aria-hidden": "true"
										}), t("unsaved")]
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-cleanPill",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
											name: "check",
											size: 13
										}), savedNotice ? t("saveSuccess") : t("allSaved")]
									}), hasInvalid ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-invalidInline",
										children: t("fixInvalidBeforeSave")
									}) : null]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-actionButtons",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "dwsd-btn dwsd-discard",
											disabled: testing || entry?.support === "unsupported" || hasInvalid,
											title: apiKey.length > 0 ? t("testUsesNewKey") : void 0,
											onClick: () => {
												test();
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
												name: "search",
												size: 14
											}), t(testing ? "testing" : "test")]
										}),
										onOpenObs !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dwsd-btn dwsd-btnGhost",
											onClick: onOpenObs,
											children: t("openObsShortcut")
										}) : null,
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dwsd-btn dwsd-discard",
											disabled: !dirty || saving,
											onClick: discard,
											children: t("discard")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "dwsd-btn dwsd-btnPrimary dwsd-save",
											disabled: !dirty || saving || hasInvalid || entry?.support === "unsupported",
											onClick: () => {
												save();
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
												name: "check",
												size: 14
											}), t(saving ? "saving" : "save")]
										})
									]
								})]
							})
						]
					})
				]
			});
		}
		/** Draft's raw `apiKeyEnv` value (undefined when untouched). */
		function draftRawEnv(bucket) {
			return bucket?.apiKeyEnv;
		}
		//#endregion
		//#region src/client/obs/range.ts
		/** 查询与导入共用的预设顺序。 */
		const RANGE_PRESETS = [
			"24h",
			"7d",
			"30d",
			"all"
		];
		/** 默认范围：近 24 小时。 */
		const DEFAULT_RANGE = { preset: "24h" };
		/** 把范围转成后端 `since` 参数：预设名或 ISO 时间戳。 */
		function sinceOf(range) {
			return range.preset === "custom" ? range.since : range.preset;
		}
		/** 把范围转成后端 `until` 参数；预设与「至今」返回 undefined。 */
		function untilOf(range) {
			return range.preset === "custom" ? range.until : void 0;
		}
		/** 本地时区的日期键 `YYYY-MM-DD`；ISO 字符串无效时原样返回。 */
		function dayKeyOf(value) {
			const date = value instanceof Date ? value : new Date(value);
			if (Number.isNaN(date.getTime())) return String(value);
			const pad = (part) => String(part).padStart(2, "0");
			return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
		}
		/** 某个本地日期的零点。 */
		function startOfDay(date) {
			return new Date(date.getFullYear(), date.getMonth(), date.getDate());
		}
		/** 某个本地日期的最后一毫秒，保证结束日整天被包含。 */
		function endOfDay(date) {
			return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
		}
		/** 起止日期对应的自定义范围；结束日按整天计入。 */
		function rangeOfDays(from, to) {
			return {
				preset: "custom",
				since: startOfDay(from).toISOString(),
				until: endOfDay(to).toISOString()
			};
		}
		/** 触发器文案：预设标签、「自 YYYY-MM-DD 起」，或「起 ~ 止」。 */
		function rangeLabelOf(t, range) {
			if (range.preset !== "custom") return t(`obsRange_${range.preset}`);
			const since = dayKeyOf(range.since);
			return range.until === void 0 ? t("obsRangeSince").replace("{date}", since) : `${since} ~ ${dayKeyOf(range.until)}`;
		}
		//#endregion
		//#region src/client/obs/api.ts
		/** Host 观测端点前缀。 */
		const OBS_BASE = "/api/web-search-diy/observability";
		/** 把筛选状态转成查询串。 */
		function queryOf$1(filters, extra = {}) {
			const params = new URLSearchParams();
			params.set("since", sinceOf(filters.range));
			const until = untilOf(filters.range);
			if (until !== void 0) params.set("until", until);
			if (filters.target.length > 0) params.set("target", filters.target);
			if (filters.includeTests) params.set("includeTests", "true");
			if (filters.errorCode.length > 0) params.set("errorCode", filters.errorCode);
			for (const [key, value] of Object.entries(extra)) if (value !== void 0 && value.length > 0) params.set(key, value);
			return params.toString();
		}
		/** 拉取汇总。 */
		async function fetchSummary(filters, signal) {
			return getJson(`${OBS_BASE}/summary?${queryOf$1(filters)}`, signal);
		}
		/** 拉取观测库的存储状态。 */
		async function fetchStorage(signal) {
			return getJson(`${OBS_BASE}/storage`, signal);
		}
		/** 拉取一页记录；页码从 1 开始。 */
		async function fetchRecords(filters, options = {}, signal) {
			const extra = {
				limit: String(options.limit ?? 50),
				page: options.page === void 0 ? void 0 : String(options.page),
				status: options.status === void 0 || options.status === "all" ? void 0 : options.status,
				query: options.query
			};
			return getJson(`${OBS_BASE}/records?${queryOf$1(filters, extra)}`, signal);
		}
		/** 导出链接：直接交给浏览器下载当前筛选范围。 */
		function exportUrl(format, filters) {
			return `${OBS_BASE}/export?${queryOf$1(filters, { format })}`;
		}
		/** 启动一次后台导入；用 {@link fetchImportStatus} 轮询进度。 */
		async function startImport(range) {
			const until = untilOf(range);
			await postJson(`${OBS_BASE}/import`, {
				since: sinceOf(range),
				...until !== void 0 ? { until } : {},
				async: true
			});
		}
		/** 读取后台导入的进度与结果。 */
		async function fetchImportStatus() {
			return getJson(`${OBS_BASE}/import/status`);
		}
		/** 清空全部观测记录；返回删除条数。 */
		async function clearObservations() {
			return (await readJsonResponse(await fetch(`${OBS_BASE}/records`, {
				method: "DELETE",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ confirm: "DELETE" })
			}))).deleted ?? 0;
		}
		//#endregion
		//#region src/client/obs/calendar.tsx
		/**
		* 时间范围选择器：预设 + 起止日期月历。
		*
		* 查询范围与导入范围共用本组件，但各自持有独立的值。第一次点日期选起点，第二次点
		* 日期选终点并收起；也可用「至今」只保留起点。月份与星期交给浏览器区域设置格式化，
		* 不新增语言键。
		*
		* @module dsh-web-search-diy/client/obs/calendar
		*/
		/** 一周从周一开始，固定 6 行以保持面板高度稳定。 */
		const WEEK_DAYS = 7;
		const CELL_COUNT = 42;
		/** 星期缩写，按浏览器区域设置生成；2024-01-01 是周一。 */
		const WEEKDAY_LABELS = Array.from({ length: WEEK_DAYS }, (_, index) => new Intl.DateTimeFormat(void 0, { weekday: "narrow" }).format(new Date(2024, 0, 1 + index)));
		/** 月份标题。 */
		function monthTitleOf(date) {
			return new Intl.DateTimeFormat(void 0, {
				year: "numeric",
				month: "long"
			}).format(date);
		}
		/** 日期的可访问名称。 */
		function dayTitleOf(date) {
			return new Intl.DateTimeFormat(void 0, { dateStyle: "long" }).format(date);
		}
		/** 某月的第一天。 */
		function firstOfMonth(date) {
			return new Date(date.getFullYear(), date.getMonth(), 1);
		}
		/** 有效日期或当前时间；自定义值损坏时不至于把日历渲染成 NaN。 */
		function safeDate(value) {
			const date = value instanceof Date ? value : new Date(value);
			return Number.isNaN(date.getTime()) ? /* @__PURE__ */ new Date() : date;
		}
		/** 6×7 的日期格，包含相邻月份的日期。 */
		function cellsOf(cursor) {
			const first = firstOfMonth(cursor);
			const offset = (first.getDay() + 6) % WEEK_DAYS;
			return Array.from({ length: CELL_COUNT }, (_, index) => {
				const date = new Date(first.getFullYear(), first.getMonth(), 1 - offset + index);
				return {
					date,
					inMonth: date.getMonth() === first.getMonth()
				};
			});
		}
		/** 时间范围下拉：预设快捷项 + 月历选起止日。 */
		function RangePicker({ label, value, onChange, t, presets = RANGE_PRESETS, className }) {
			const [open, setOpen] = react.useState(false);
			const [cursor, setCursor] = react.useState(() => firstOfMonth(safeDate(value.preset === "custom" ? value.since : /* @__PURE__ */ new Date())));
			/** 已点起点、等待终点的本地零点 ISO。 */
			const [pendingStart, setPendingStart] = react.useState(null);
			const rootRef = react.useRef(null);
			/** 当前高亮区间；等待终点时只高亮起点。 */
			const boundsOf = () => {
				if (pendingStart !== null) {
					const at = startOfDay(safeDate(pendingStart)).getTime();
					return {
						start: at,
						end: at
					};
				}
				if (value.preset !== "custom") return {
					start: null,
					end: null
				};
				const start = startOfDay(safeDate(value.since)).getTime();
				return {
					start,
					end: value.until === void 0 ? start : startOfDay(safeDate(value.until)).getTime()
				};
			};
			const bounds = boundsOf();
			/** 点击外部或按 Esc 关闭；测试环境没有 document 监听器时静默跳过。 */
			react.useEffect(() => {
				if (!open) return;
				if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
				const onPointerDown = (event) => {
					const root = rootRef.current;
					if (root !== null && event.target instanceof Node && !root.contains(event.target)) {
						setPendingStart(null);
						setOpen(false);
					}
				};
				const onKeyDown = (event) => {
					if (event.key === "Escape") {
						setPendingStart(null);
						setOpen(false);
					}
				};
				document.addEventListener("pointerdown", onPointerDown);
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown);
					document.removeEventListener("keydown", onKeyDown);
				};
			}, [open]);
			/** 打开时清空半选状态，并把日历定位到当前选中值所在月份。 */
			const toggle = () => {
				if (!open) {
					setPendingStart(null);
					setCursor(firstOfMonth(safeDate(value.preset === "custom" ? value.since : /* @__PURE__ */ new Date())));
				} else setPendingStart(null);
				setOpen(!open);
			};
			const choosePreset = (preset) => {
				setPendingStart(null);
				onChange({ preset });
				setOpen(false);
			};
			/** 第一次点起点，第二次点终点；反向选择时自动交换。 */
			const pickDay = (date) => {
				if (pendingStart === null) {
					setPendingStart(startOfDay(date).toISOString());
					return;
				}
				const first = Date.parse(pendingStart);
				const second = startOfDay(date).getTime();
				onChange(rangeOfDays(new Date(Math.min(first, second)), new Date(Math.max(first, second))));
				setPendingStart(null);
				setOpen(false);
			};
			/** 单日区间：今天 00:00 到 23:59:59.999。 */
			const chooseToday = () => {
				onChange(rangeOfDays(/* @__PURE__ */ new Date(), /* @__PURE__ */ new Date()));
				setPendingStart(null);
				setOpen(false);
			};
			/** 只保留起点：从已选起点（或当前选中范围起点）到现在。 */
			const chooseUntilNow = () => {
				onChange({
					preset: "custom",
					since: pendingStart ?? (value.preset === "custom" ? value.since : (/* @__PURE__ */ new Date()).toISOString())
				});
				setPendingStart(null);
				setOpen(false);
			};
			const shiftMonth = (delta) => {
				setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
			};
			const triggerText = open && pendingStart !== null ? t("obsRangePickEnd") : rangeLabelOf(t, value);
			const canChooseUntilNow = pendingStart !== null || value.preset === "custom";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: rootRef,
				className: [
					"dwsd-obs-filter",
					"dwsd-obs-range",
					className ?? ""
				].filter((part) => part.length > 0).join(" "),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-filterLabel",
						children: label
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dwsd-obs-rangeTrigger",
						"aria-haspopup": "dialog",
						"aria-expanded": open,
						"aria-label": `${label} ${triggerText}`,
						onClick: toggle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-obs-rangeValue",
							children: triggerText
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-obs-rangeCaret",
							"aria-hidden": "true",
							children: "▾"
						})]
					}),
					open ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-cal",
						role: "dialog",
						"aria-label": label,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-calPresets",
								role: "group",
								"aria-label": label,
								children: presets.map((preset) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `dwsd-obs-calPreset${value.preset === preset && pendingStart === null ? " dwsd-obs-calPresetOn" : ""}`,
									"aria-pressed": value.preset === preset && pendingStart === null,
									onClick: () => {
										choosePreset(preset);
									},
									children: t(`obsRange_${preset}`)
								}, preset))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-obs-calHead",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-calNav",
										"aria-label": t("obsCalendarPrev"),
										onClick: () => {
											shiftMonth(-1);
										},
										children: "‹"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-obs-calTitle",
										children: monthTitleOf(cursor)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-calNav",
										"aria-label": t("obsCalendarNext"),
										onClick: () => {
											shiftMonth(1);
										},
										children: "›"
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-calWeek",
								"aria-hidden": "true",
								children: WEEKDAY_LABELS.map((weekday) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: weekday }, weekday))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-calGrid",
								role: "group",
								"aria-label": label,
								children: cellsOf(cursor).map(({ date, inMonth }) => {
									const day = startOfDay(date).getTime();
									const selected = bounds.start !== null && day >= bounds.start && day <= (bounds.end ?? bounds.start);
									const edge = day === bounds.start || day === (bounds.end ?? bounds.start);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: [
											"dwsd-obs-calDay",
											inMonth ? "" : "dwsd-obs-calDayOut",
											selected && !edge ? "dwsd-obs-calDayInRange" : "",
											edge ? "dwsd-obs-calDayOn" : ""
										].filter((part) => part.length > 0).join(" "),
										"aria-pressed": selected,
										"aria-label": dayTitleOf(date),
										onClick: () => {
											pickDay(date);
										},
										children: date.getDate()
									}, dayKeyOf(date));
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-obs-calFoot",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-obs-calActions",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-link",
										onClick: chooseToday,
										children: t("obsRange_today")
									}), canChooseUntilNow ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-link",
										onClick: chooseUntilNow,
										children: t("obsRangeUntilNow")
									}) : null]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-calHint",
									children: pendingStart !== null ? `${t("obsRangePickEnd")} · ${dayKeyOf(pendingStart)}` : rangeLabelOf(t, value)
								})]
							})
						]
					}) : null
				]
			});
		}
		//#endregion
		//#region src/client/obs/format.ts
		/**
		* 观测页的数字与日期格式。
		*
		* 不使用硬编码语言：数字跟随浏览器区域设置，日期用固定字段（月-日 时:分:秒），
		* 避免在图表与表格里出现未翻译的英文单词。
		*
		* @module dsh-web-search-diy/client/obs/format
		*/
		/** 0–1 的比例转百分比；null 显示破折号。 */
		function percentOf(ratio) {
			if (ratio === null || !Number.isFinite(ratio)) return "—";
			return `${Math.round(ratio * 100)}%`;
		}
		/** 毫秒显示：一公里以内保留整数毫秒，超过用一位小数秒。 */
		function durationOf(ms) {
			if (!Number.isFinite(ms) || ms < 0) return "—";
			if (ms < 1e3) return `${Math.round(ms)}ms`;
			return `${(ms / 1e3).toFixed(1)}s`;
		}
		/** 计数与平均值的紧凑显示。 */
		function numberOf(value, fractionDigits = 0) {
			if (!Number.isFinite(value)) return "—";
			return new Intl.NumberFormat(void 0, {
				maximumFractionDigits: fractionDigits,
				minimumFractionDigits: fractionDigits
			}).format(value);
		}
		/** 字节大小：B / KB / MB / GB，保留 1 位小数（B 取整）。 */
		function bytesOf(bytes) {
			if (!Number.isFinite(bytes) || bytes < 0) return "—";
			if (bytes < 1024) return `${Math.round(bytes)} B`;
			const units = [
				"KB",
				"MB",
				"GB",
				"TB"
			];
			let value = bytes / 1024;
			let index = 0;
			while (value >= 1024 && index < units.length - 1) {
				value /= 1024;
				index += 1;
			}
			return `${value.toFixed(1)} ${units[index]}`;
		}
		/** 紧凑日期：`10-31 20:41:13`。 */
		function timeOf(iso) {
			const date = new Date(iso);
			if (Number.isNaN(date.getTime())) return iso;
			const pad = (value) => String(value).padStart(2, "0");
			return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
		}
		/** target 的展示名；历史导入记录没有 provider，显示为「历史记录」。 */
		function targetLabelOf(t, target) {
			return target === "historical" ? t("obsHistoricalTarget") : target;
		}
		/** 搜索词的表格显示：折叠空白并按字符截断。 */
		function queryOf(query, max = 48) {
			const collapsed = query.replace(/\s+/gu, " ").trim();
			const characters = [...collapsed];
			return characters.length <= max ? collapsed : `${characters.slice(0, max).join("")}…`;
		}
		//#endregion
		//#region src/client/obs/charts.tsx
		/**
		* 趋势图：成功率实线与 P95 虚线，共用时间轴；空桶断线而不是画成 0。
		*
		* 纯 SVG，无第三方图表依赖；hover 用 HTML tooltip，图表本身带 `role="img"` 与
		* 概括性 `aria-label`。
		*
		* @module dsh-web-search-diy/client/obs/charts
		*/
		/** 初始画布宽度；挂载后按容器实测宽度重算，避免固定画布在宽屏下只占左侧一段。 */
		const INITIAL_WIDTH = 640;
		const HEIGHT = 184;
		const PAD_X = 30;
		const PAD_Y = 16;
		/** 一段连续点的折线路径；null 处断开。 */
		function linePath(values, x, y) {
			let path = "";
			let pen = false;
			for (let index = 0; index < values.length; index += 1) {
				const value = values[index];
				if (value === null) {
					pen = false;
					continue;
				}
				path += `${pen ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)} `;
				pen = true;
			}
			return path.trim();
		}
		/** 成功率的面积填充；每段连续点闭合到底边。 */
		function areaPath(values, x, y) {
			const base = 168 .toFixed(1);
			let path = "";
			let start = null;
			for (let index = 0; index < values.length; index += 1) {
				const value = values[index];
				if (value !== null && start === null) {
					start = index;
					path += `M${x(index).toFixed(1)},${base} `;
				}
				if (value === null && start !== null) {
					const end = index - 1;
					path += `L${x(end).toFixed(1)},${base} Z `;
					start = null;
					continue;
				}
				if (value !== null && start !== null) path += `L${x(index).toFixed(1)},${y(value).toFixed(1)} `;
			}
			if (start !== null) path += `L${x(values.length - 1).toFixed(1)},${base} Z `;
			return path.trim();
		}
		/** 时间轴的短标签：保留日期与时分，跨天范围也能区分首尾。 */
		function tickLabel(iso) {
			return timeOf(iso).slice(0, 11);
		}
		/** The trend chart. */
		function TrendChart({ t, buckets }) {
			const [active, setActive] = react.useState(null);
			const chartRef = react.useRef(null);
			const [width, setWidth] = react.useState(INITIAL_WIDTH);
			const hasData = buckets.some((bucket) => bucket.count > 0);
			/** 观察容器内容盒宽度并同步 viewBox，让折线与边框同宽。 */
			react.useEffect(() => {
				const element = chartRef.current;
				if (element === null || typeof ResizeObserver === "undefined") return;
				const observer = new ResizeObserver((entries) => {
					const entry = entries[0];
					if (entry !== void 0 && entry.contentRect.width > 0) setWidth(entry.contentRect.width);
				});
				observer.observe(element);
				return () => observer.disconnect();
			}, [hasData]);
			const canvasWidth = Math.max(320, width);
			if (!hasData) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dwsd-obs-panelCard",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dwsd-obs-panelHead",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: "dwsd-obs-sectionTitle",
						children: t("obsTrend")
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-chart dwsd-obs-chartEmpty",
					ref: chartRef,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						viewBox: `0 0 ${canvasWidth} ${HEIGHT}`,
						role: "img",
						"aria-label": t("obsNoData"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
							x1: PAD_X,
							y1: 168,
							x2: canvasWidth - PAD_X,
							y2: 168,
							className: "dwsd-obs-chartAxis"
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-obs-hint",
						children: t("obsNoData")
					})]
				})]
			});
			const step = buckets.length > 1 ? (canvasWidth - 60) / (buckets.length - 1) : 0;
			const xAt = (index) => PAD_X + index * step;
			const maxP95 = Math.max(1e3, ...buckets.map((bucket) => bucket.p95 ?? 0));
			const yOfRatio = (ratio) => 168 - ratio * 152;
			const yOfP95 = (ms) => 168 - ms / maxP95 * 152;
			const maxErrors = Math.max(1, ...buckets.map((bucket) => bucket.errorCount));
			const barWidth = Math.max(1, step * .35);
			const errorHeight = (count) => count / maxErrors * 152 * .3;
			const successValues = buckets.map((bucket) => bucket.count > 0 ? bucket.successRate : null);
			const p95Values = buckets.map((bucket) => bucket.count > 0 ? bucket.p95 : null);
			const rates = successValues.filter((value) => value !== null);
			const minRate = rates.length > 0 ? Math.min(...rates) : 0;
			const maxRate = rates.length > 0 ? Math.max(...rates) : 0;
			const ariaLabel = t("obsTrendAria").replace("{min}", percentOf(minRate)).replace("{max}", percentOf(maxRate)).replace("{buckets}", String(buckets.length));
			const activeBucket = active !== null ? buckets[active] : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dwsd-obs-panelCard",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-panelHead",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: "dwsd-obs-sectionTitle",
						children: t("obsTrend")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dwsd-obs-legend",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dwsd-obs-legendItem",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-legendLine dwsd-obs-legendSuccess",
									"aria-hidden": "true"
								}), t("obsTrendSuccess")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dwsd-obs-legendItem",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-legendLine dwsd-obs-legendP95",
									"aria-hidden": "true"
								}), t("obsTrendP95")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dwsd-obs-legendItem",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-legendBar",
									"aria-hidden": "true"
								}), t("obsTrendErrors")]
							})
						]
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-chart",
					ref: chartRef,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
							viewBox: `0 0 ${canvasWidth} ${HEIGHT}`,
							role: "img",
							"aria-label": ariaLabel,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("linearGradient", {
									id: "dwsdTrendAreaGrad",
									x1: "0",
									y1: "0",
									x2: "0",
									y2: "1",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: "#5279f4",
										stopOpacity: "0.2"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: "#5279f4",
										stopOpacity: "0.01"
									})]
								}) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
									x1: PAD_X,
									y1: PAD_Y,
									x2: canvasWidth - PAD_X,
									y2: PAD_Y,
									className: "dwsd-obs-chartGrid"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
									x1: PAD_X,
									y1: 92,
									x2: canvasWidth - PAD_X,
									y2: 92,
									className: "dwsd-obs-chartGrid"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
									x1: PAD_X,
									y1: 168,
									x2: canvasWidth - PAD_X,
									y2: 168,
									className: "dwsd-obs-chartAxis"
								}),
								buckets.map((bucket, index) => bucket.errorCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
									x: xAt(index) - barWidth / 2,
									y: 168 - errorHeight(bucket.errorCount),
									width: barWidth,
									height: errorHeight(bucket.errorCount),
									className: "dwsd-obs-chartErrors"
								}, `errors-${bucket.at}`) : null),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: areaPath(successValues, xAt, yOfRatio),
									className: "dwsd-obs-chartArea",
									style: { fill: "url(#dwsdTrendAreaGrad)" }
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: linePath(successValues, xAt, yOfRatio),
									className: "dwsd-obs-chartSuccess"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: linePath(p95Values, xAt, yOfP95),
									className: "dwsd-obs-chartP95"
								}),
								buckets.map((bucket, index) => bucket.count > 0 && bucket.successRate !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
									cx: xAt(index),
									cy: yOfRatio(bucket.successRate),
									r: 2.5,
									className: "dwsd-obs-chartDot"
								}, `dot-${bucket.at}`) : null),
								buckets.map((bucket, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
									x: Math.max(0, xAt(index) - step / 2),
									y: 0,
									width: Math.max(step, 1),
									height: HEIGHT,
									className: "dwsd-obs-chartHit",
									onMouseEnter: () => {
										setActive(index);
									},
									onMouseLeave: () => {
										setActive(null);
									}
								}, bucket.at))
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-chartTicks",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tickLabel(buckets[0].at) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: tickLabel(buckets[buckets.length - 1].at) })]
						}),
						activeBucket !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-chartTip",
							role: "status",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: timeOf(activeBucket.at) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsMetricSuccess"),
									": ",
									percentOf(activeBucket.successRate)
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsTrendP95"),
									": ",
									activeBucket.p95 === null ? "—" : durationOf(activeBucket.p95)
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsTrendErrors"),
									": ",
									activeBucket.errorCount
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsMetricCount"),
									": ",
									activeBucket.count
								] })
							]
						}) : null
					]
				})]
			});
		}
		//#endregion
		//#region src/client/obs/shared.tsx
		/** One status cell: a dot plus text inside a soft pill, so color is never the only signal. */
		function StatusCell({ t, ok }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ok ? "dwsd-obs-status dwsd-pillOk" : "dwsd-obs-status dwsd-obs-statusFail dwsd-pillBad",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ok ? "dwsd-obs-dot dwsd-obs-dotOk" : "dwsd-obs-dot dwsd-obs-dotFail",
					"aria-hidden": "true"
				}), t(ok ? "obsStatusOk" : "obsStatusFail")]
			});
		}
		/** An endpoint failure banner that keeps already-loaded data on screen. */
		function ErrorBanner({ t, message, onRetry }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-banner",
				role: "alert",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dwsd-obs-bannerText",
					children: [
						t("obsError"),
						": ",
						message
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dwsd-obs-btn",
					onClick: onRetry,
					children: t("obsRetry")
				})]
			});
		}
		/** A skeleton for the metric cards; no full-page spinner. */
		function MetricSkeleton() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dwsd-obs-cards",
				"aria-hidden": "true",
				children: Array.from({ length: 4 }, (_unused, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-card",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dwsd-obs-skeleton dwsd-obs-skeletonLabel" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dwsd-obs-skeleton dwsd-obs-skeletonValue" })]
				}, index))
			});
		}
		/** One table skeleton row set. */
		function TableSkeleton({ rows = 5 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dwsd-obs-skeletonRows",
				"aria-hidden": "true",
				children: Array.from({ length: rows }, (_unused, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dwsd-obs-skeleton dwsd-obs-skeletonRow" }, index))
			});
		}
		/** Shared empty state with an optional action. */
		function EmptyState({ t, title, hint, actionLabel, onAction, icon = "search" }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-empty",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-emptyIcon",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
							name: icon,
							size: 24
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-obs-emptyTitle",
						children: title
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-obs-hint",
						children: hint
					}),
					actionLabel !== void 0 && onAction !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dwsd-obs-btn",
						onClick: onAction,
						children: actionLabel
					}) : null
				]
			});
		}
		/** A primary KPI card: icon + label on top, large tabular number, optional sub-line. */
		function MetricCard({ label, value, icon, sub }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-card dwsd-obs-cardHero",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-cardTop",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-obs-cardLabel",
							children: label
						}), icon !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dwsd-obs-cardIcon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								name: icon,
								size: 15
							})
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-cardValue",
						children: value
					}),
					sub !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-cardSub",
						children: sub
					}) : null
				]
			});
		}
		/** A compact quality metric card with a small proportion meter underneath. */
		function QualityCard({ label, value, ratio, tone }) {
			const width = ratio === null || !Number.isFinite(ratio) ? 0 : Math.max(0, Math.min(1, ratio)) * 100;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-card dwsd-obs-cardQuality",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-cardLabel",
						children: label
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-qualityValue",
						children: value
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-meter",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: `dwsd-meterFill dwsd-meter-${tone}`,
							style: { width: `${width.toFixed(1)}%` }
						})
					})
				]
			});
		}
		//#endregion
		//#region src/client/obs/overview.tsx
		/** The target ranking table. */
		function TargetRanking({ t, summary, onOpenTarget }) {
			if (summary.byTarget.length === 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dwsd-obs-panelCard",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-panelHead",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: "dwsd-obs-sectionTitle",
						children: t("obsTargetRanking")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-hint",
						children: t("clickRowHint")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dwsd-obs-tableWrap dwsd-obs-tableCardless",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dwsd-obs-table",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("caption", {
								className: "dwsd-obs-caption",
								children: t("obsTargetRanking")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("obsTableTarget")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num",
									children: t("obsMetricCount")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num",
									children: t("obsMetricSuccess")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num",
									children: t("obsMetricP95")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num",
									children: t("obsMetricSources")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num dwsd-obs-colSummary",
									children: t("obsMetricSummary")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num",
									children: t("obsTableErrors")
								})
							] }) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: summary.byTarget.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
								className: "dwsd-obs-clickable",
								tabIndex: 0,
								onClick: () => {
									onOpenTarget(row.target);
								},
								onKeyDown: (event) => {
									if (event.key === "Enter" || event.key === " ") {
										event.preventDefault();
										onOpenTarget(row.target);
									}
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-targetCell",
										children: targetLabelOf(t, row.target)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-num",
										children: numberOf(row.count)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: `dwsd-obs-num ${row.successRate < .9 ? "dwsd-obs-warnText" : "dwsd-obs-okText"}`,
										children: percentOf(row.successRate)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-num",
										children: durationOf(row.p95)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-num",
										children: numberOf(row.avgSources, 1)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-num dwsd-obs-colSummary",
										children: percentOf(row.summaryCoverage)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: `dwsd-obs-num${row.errorCount > 0 ? " dwsd-obs-errText" : ""}`,
										children: row.errorCount > 0 ? numberOf(row.errorCount) : "—"
									})
								]
							}, row.target)) })
						]
					})
				})]
			});
		}
		/** The failure-code ranking; clicking a row opens the records view filtered by that code. */
		function ErrorRanking({ t, summary, onOpenError }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dwsd-obs-panelCard",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-panelHead",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: "dwsd-obs-sectionTitle",
						children: t("obsErrorRanking")
					}), summary.topErrors.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-tag dwsd-tagBad",
						children: summary.topErrors.length
					}) : null]
				}), summary.topErrors.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-miniEmpty",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-miniEmptyIcon dwsd-obs-okText",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
							name: "check",
							size: 18
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-obs-emptyTitle",
						children: t("noErrorsTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dwsd-obs-hint",
						children: t("noErrorsHint")
					})] })]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dwsd-obs-tableWrap dwsd-obs-tableCardless",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dwsd-obs-table dwsd-errTable",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("caption", {
								className: "dwsd-obs-caption",
								children: t("obsErrorRanking")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("colgroup", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("col", { style: { width: "50%" } }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("col", { style: { width: 54 } }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("col", {})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("obsErrorCode")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "dwsd-obs-num dwsd-errCountCol",
									children: t("obsErrorCount")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("obsErrorLastMessage")
								})
							] }) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: summary.topErrors.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
								className: "dwsd-obs-clickable",
								tabIndex: 0,
								onClick: () => {
									onOpenError(row.code);
								},
								onKeyDown: (event) => {
									if (event.key === "Enter" || event.key === " ") {
										event.preventDefault();
										onOpenError(row.code);
									}
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-targetCell",
										title: row.code,
										children: row.code
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-num dwsd-obs-errText",
										children: numberOf(row.count)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dwsd-obs-queryCell",
										title: row.lastMessage,
										children: queryOf(row.lastMessage, 80)
									})
								]
							}, row.code)) })
						]
					})
				})]
			});
		}
		/** The source-domain ranking with share bars; follows the active filters. */
		function HostRanking({ t, summary }) {
			const maxCount = Math.max(1, ...summary.topHosts.map((row) => row.count));
			const totalCount = summary.topHosts.reduce((sum, row) => sum + row.count, 0);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dwsd-obs-panelCard",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-panelHead",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: "dwsd-obs-sectionTitle",
						children: t("obsHostRanking")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-hint",
						children: numberOf(summary.topHosts.length)
					})]
				}), summary.topHosts.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dwsd-obs-hint",
					children: t("obsNoData")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dwsd-hostList",
					children: summary.topHosts.map((row, index) => {
						const share = totalCount > 0 ? row.count / totalCount : 0;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dwsd-hostItem",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-hostRow",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-hostRank",
										children: index + 1
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-hostName",
										title: row.host,
										children: row.host
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-hostCount",
										children: numberOf(row.count)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-hostShare",
										children: percentOf(share)
									})
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-meter dwsd-hostMeter",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-meterFill dwsd-meter-brand",
									style: { width: `${(row.count / maxCount * 100).toFixed(1)}%` }
								})
							})]
						}, row.host);
					})
				})]
			});
		}
		/** The overview view. */
		function Overview(props) {
			const { t, summary } = props;
			if (props.loading && summary === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-view",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetricSkeleton, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TableSkeleton, { rows: 4 })]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-view",
				children: [props.error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorBanner, {
					t,
					message: props.error,
					onRetry: props.onRefresh
				}) : null, summary === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
					t,
					title: t("obsEmpty"),
					hint: t("obsEmptyHint")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-content",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-heroGrid",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetricCard, {
									label: t("obsMetricCount"),
									value: numberOf(summary.totals.count),
									icon: "search",
									sub: t("metricTargetsSub").replace("{count}", String(summary.byTarget.length))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetricCard, {
									label: t("obsMetricSuccess"),
									value: percentOf(summary.totals.successRate),
									icon: "check",
									sub: t("metricSuccessSub").replace("{ok}", String(Math.max(0, summary.totals.count - summary.totals.errorCount))).replace("{total}", String(summary.totals.count))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetricCard, {
									label: t("obsMetricP95"),
									value: durationOf(summary.totals.p95),
									icon: "clock",
									sub: `P50 ${durationOf(summary.totals.p50)}`
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MetricCard, {
									label: t("obsMetricSources"),
									value: numberOf(summary.totals.avgSources, 1),
									icon: "globe",
									sub: t("metricSourcesSub")
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dwsd-obs-panelCard",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-panelHead",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-obs-sectionTitle",
									children: t("qualityMetricsTitle")
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-obs-qualityGrid",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QualityCard, {
										label: t("obsMetricSummary"),
										value: percentOf(summary.totals.summaryCoverage),
										ratio: summary.totals.summaryCoverage,
										tone: "brand"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QualityCard, {
										label: t("obsMetricEmptySource"),
										value: percentOf(summary.totals.emptySourceRate),
										ratio: summary.totals.emptySourceRate,
										tone: "warn"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QualityCard, {
										label: t("obsMetricEmptyAnswer"),
										value: percentOf(summary.totals.emptyAnswerRate),
										ratio: summary.totals.emptyAnswerRate,
										tone: "warn"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QualityCard, {
										label: t("obsMetricTruncated"),
										value: percentOf(summary.totals.truncatedRate),
										ratio: summary.totals.truncatedRate,
										tone: "warn"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(QualityCard, {
										label: t("obsMetricTimeout"),
										value: percentOf(summary.totals.timeoutRate),
										ratio: summary.totals.timeoutRate,
										tone: "warn"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TrendChart, {
							t,
							buckets: summary.byBucket
						}),
						summary.totals.count === 0 ? props.filtered ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
							t,
							title: t("obsEmptyFiltered"),
							hint: t("obsEmptyFilteredHint"),
							actionLabel: t("obsClearFilters"),
							onAction: props.onClearFilters
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
							t,
							title: t("obsEmpty"),
							hint: t("obsEmptyHint")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TargetRanking, {
							t,
							summary,
							onOpenTarget: props.onOpenTarget
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-twoCol",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorRanking, {
								t,
								summary,
								onOpenError: props.onOpenError
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostRanking, {
								t,
								summary
							})]
						})] })
					]
				})]
			});
		}
		//#endregion
		//#region src/client/obs/records.tsx
		/**
		* 记录页：状态分段筛选、错误码与搜索词筛选、时间倒序表格、展开详情与页码分页。
		*
		* @module dsh-web-search-diy/client/obs/records
		*/
		/** 每页条数选项；默认 10 条。 */
		const PAGE_SIZES = [
			10,
			20,
			50,
			100
		];
		const DEFAULT_PAGE_SIZE = 10;
		/** 页码列表：首尾页 + 当前页附近，间隔用 `"gap"` 表示。 */
		function pageItemsOf(page, totalPages) {
			if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
			const pages = /* @__PURE__ */ new Set([1, totalPages]);
			if (page <= 4) for (let value = 2; value <= 5; value += 1) pages.add(value);
			else if (page >= totalPages - 3) for (let value = totalPages - 4; value < totalPages; value += 1) pages.add(value);
			else for (let value = page - 1; value <= page + 1; value += 1) pages.add(value);
			const sorted = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((left, right) => left - right);
			const items = [];
			let previous = 0;
			for (const value of sorted) {
				if (previous > 0 && value - previous > 1) items.push("gap");
				items.push(value);
				previous = value;
			}
			return items;
		}
		/** 分页栏：总数、上一页/下一页、页码、每页条数与跳页。 */
		function Pager({ t, page, pageSize, total, loading, onPage, onPageSize }) {
			const totalPages = Math.max(1, Math.ceil(total / pageSize));
			const [jump, setJump] = react.useState("");
			const go = (target) => {
				if (loading) return;
				onPage(Math.min(Math.max(target, 1), totalPages));
			};
			const applyJump = () => {
				const value = Number(jump);
				if (!Number.isFinite(value) || jump.trim() === "") return;
				go(Math.trunc(value));
				setJump("");
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-pager",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dwsd-obs-totalText",
						children: t("obsTotalCount").replace("{count}", numberOf(total))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-pageNav",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-obs-pageArrow",
								disabled: loading || page <= 1,
								"aria-label": t("obsPrevPage"),
								onClick: () => {
									go(page - 1);
								},
								children: "‹"
							}),
							pageItemsOf(page, totalPages).map((item, index) => item === "gap" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dwsd-obs-pageGap",
								"aria-hidden": "true",
								children: "…"
							}, `gap-${index}`) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: `dwsd-obs-pageBtn${item === page ? " dwsd-obs-pageBtnOn" : ""}`,
								"aria-current": item === page ? "page" : void 0,
								"aria-label": t("obsPageNumber").replace("{page}", String(item)),
								disabled: loading,
								onClick: () => {
									go(item);
								},
								children: item
							}, item)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-obs-pageArrow",
								disabled: loading || page >= totalPages,
								"aria-label": t("obsNextPage"),
								onClick: () => {
									go(page + 1);
								},
								children: "›"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
						className: "dwsd-obs-input dwsd-obs-pageSize",
						value: pageSize,
						disabled: loading,
						"aria-label": t("obsPageSizeLabel"),
						onChange: (event) => {
							onPageSize(Number(event.target.value));
						},
						children: PAGE_SIZES.map((size) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: size,
							children: t("obsPageSize").replace("{size}", String(size))
						}, size))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dwsd-obs-pageJump",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("obsPageJump") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "dwsd-obs-input dwsd-obs-pageJumpInput",
								type: "number",
								min: 1,
								max: totalPages,
								value: jump,
								onChange: (event) => {
									setJump(event.target.value);
								},
								onKeyDown: (event) => {
									if (event.key === "Enter") applyJump();
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("obsPageUnit") })
						]
					})
				]
			});
		}
		/** 只把 http(s) URL 渲染成链接。 */
		function safeHref(url) {
			if (url === void 0) return void 0;
			try {
				const parsed = new URL(url);
				return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : void 0;
			} catch {
				return;
			}
		}
		/** 来源预览：优先 summary，其次 snippet，截到 400 字符供阅读。 */
		function previewOf(source) {
			const text = (source.summary ?? source.snippet ?? "").trim();
			const characters = [...text];
			return characters.length <= 400 ? text : `${characters.slice(0, 400).join("")}…`;
		}
		/** 展开详情需要展示的来源标记。 */
		function sourceMarks(t, source) {
			const marks = [];
			if (source.hasSummary) marks.push(t("obsSourceSummary"));
			if (source.hasSnippet) marks.push(t("obsSourceSnippet"));
			if (!source.hasTitle) marks.push(t("obsSourceNoTitle"));
			return marks;
		}
		/** One record row plus, when expanded, its detail row. */
		function RecordRows({ t, record, open, onToggle, onCopy }) {
			const detailsId = `dwsd-obs-details-${record.id}`;
			return [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
				className: open ? "dwsd-obs-clickable dwsd-obs-openRow" : "dwsd-obs-clickable",
				tabIndex: 0,
				"aria-expanded": open,
				"aria-controls": detailsId,
				onClick: onToggle,
				onKeyDown: (event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						onToggle();
					}
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-chevronCell",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: open ? "dwsd-chevronOpen" : "dwsd-chevronClosed",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								name: "chevronRight",
								size: 14
							})
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-timeCell",
						children: timeOf(record.at)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-targetCell",
						children: targetLabelOf(t, record.target)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-queryCell",
						title: record.query,
						children: queryOf(record.query, 64)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-num",
						children: durationOf(record.durationMs)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-num",
						children: numberOf(record.sourceCount)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						className: "dwsd-obs-num dwsd-obs-colSummary",
						children: record.sourceCount === 0 ? "—" : numberOf(record.withSummary)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusCell, {
						t,
						ok: record.ok
					}) })
				]
			}, "row"), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", {
				id: detailsId,
				className: "dwsd-obs-detailRow",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
					colSpan: 8,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-detail",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-detailHeadRow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: "dwsd-obs-detailQuery",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [t("obsDetailsQuery"), ":"] }),
										" ",
										record.query
									]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dwsd-obs-detailActions",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-btn",
										onClick: (event) => {
											event.stopPropagation();
											onCopy();
										},
										children: t("obsCopyJson")
									})
								})]
							}),
							record.errorCode !== void 0 || record.errorMessage !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-errorBox",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: "dwsd-obs-detailError",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [t("obsDetailsError"), ":"] }),
										" ",
										record.errorCode ?? "",
										record.errorMessage !== void 0 ? `${record.errorCode !== void 0 ? ": " : ""}${record.errorMessage}` : ""
									]
								})
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-detailChips",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsDetailsKind") }), record.kind]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsTableDuration") }), durationOf(record.durationMs)]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsTableSources") }), numberOf(record.sourceCount)]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsDetailsAnswer") }), numberOf(record.answerChars)]
									}),
									record.truncated ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-detailChip dwsd-detailChipWarn",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsMetricTruncated") })
									}) : null,
									record.sessionId !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsDetailsSession") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: record.sessionId })]
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-detailChip",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("obsDetailsRecordId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: record.id })]
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-detailBlock",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dwsd-obs-detailTitle",
									children: t("obsAnswerTitle")
								}), record.answer !== void 0 && record.answer.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
									className: "dwsd-obs-answer",
									children: record.answer
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dwsd-obs-hint",
									children: t("obsAnswerEmpty")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-detailBlock",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
									className: "dwsd-obs-detailTitle",
									children: [
										t("obsDetailsSources"),
										" (",
										numberOf(record.sources.length),
										")"
									]
								}), record.sources.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dwsd-obs-hint",
									children: t("obsNoData")
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: "dwsd-obs-sourceList",
									children: record.sources.map((source) => {
										const href = safeHref(source.url);
										const preview = previewOf(source);
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
											className: "dwsd-obs-sourceItem",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dwsd-obs-sourceHead",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-sourceDot",
														"aria-hidden": "true",
														children: (source.host || "·").slice(0, 1).toUpperCase()
													}),
													href !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
														className: "dwsd-obs-sourceTitle",
														href,
														target: "_blank",
														rel: "noopener noreferrer",
														onClick: (event) => event.stopPropagation(),
														children: source.title ?? source.host ?? href
													}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-obs-sourceTitle",
														children: source.title ?? t("obsSourceNoTitle")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-obs-sourceHost",
														children: source.host.length > 0 ? source.host : t("obsSourceNoHost")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-obs-marks",
														children: sourceMarks(t, source).map((mark) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: "dwsd-obs-mark",
															children: mark
														}, mark))
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "dwsd-obs-sourceHash",
														children: source.urlHash.slice(0, 8)
													})
												]
											}), preview.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
												className: "dwsd-obs-sourceText",
												children: preview
											}) : null]
										}, source.urlHash);
									})
								})]
							})
						]
					})
				})
			}, "details") : null];
		}
		/** The records view. */
		function Records(props) {
			const { t, filters } = props;
			const [status, setStatus] = react.useState("all");
			const [term, setTerm] = react.useState("");
			const [appliedTerm, setAppliedTerm] = react.useState("");
			const [records, setRecords] = react.useState([]);
			const [total, setTotal] = react.useState(0);
			const [page, setPage] = react.useState(1);
			const [pageSize, setPageSize] = react.useState(DEFAULT_PAGE_SIZE);
			const [retryToken, setRetryToken] = react.useState(0);
			const [expanded, setExpanded] = react.useState(null);
			const [loading, setLoading] = react.useState(true);
			const [error, setError] = react.useState(null);
			const [toast, setToast] = react.useState(null);
			const toastTimer = react.useRef(null);
			const abortRef = react.useRef(null);
			/** 筛选条件变了就回到第一页；页码变化本身不重置。 */
			const filterKey = `${JSON.stringify(filters)}|${status}|${appliedTerm}|${pageSize}`;
			const filterKeyRef = react.useRef(filterKey);
			/** 加载当前页；响应里的页码是后端夹紧后的实际页码。 */
			react.useEffect(() => {
				const changed = filterKeyRef.current !== filterKey;
				filterKeyRef.current = filterKey;
				/** 筛选变化时先回到第一页，避免先请求旧页再请求第一页。 */
				if (changed && page !== 1) {
					setPage(1);
					return;
				}
				abortRef.current?.abort();
				const controller = new AbortController();
				abortRef.current = controller;
				setLoading(true);
				setError(null);
				(async () => {
					try {
						const result = await fetchRecords(filters, {
							page,
							limit: pageSize,
							status,
							query: appliedTerm
						}, controller.signal);
						if (controller.signal.aborted) return;
						setRecords(result.records);
						setTotal(result.total);
						setPage(result.page);
					} catch (cause) {
						if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : String(cause));
					} finally {
						if (!controller.signal.aborted) setLoading(false);
					}
				})();
				return () => controller.abort();
			}, [
				filterKey,
				page,
				props.refreshToken,
				retryToken
			]);
			/** Clear the toast timer on unmount. */
			react.useEffect(() => () => {
				if (toastTimer.current !== null) clearTimeout(toastTimer.current);
			}, []);
			/** Show a two-second toast. */
			const showToast = (text) => {
				if (toastTimer.current !== null) clearTimeout(toastTimer.current);
				setToast(text);
				toastTimer.current = setTimeout(() => {
					setToast(null);
					toastTimer.current = null;
				}, 2e3);
			};
			/** Copy one record as JSON. */
			const copy = async (record) => {
				try {
					await navigator.clipboard.writeText(JSON.stringify(record, null, 2));
					showToast(t("obsCopied"));
				} catch {
					showToast(t("obsCopyFailed"));
				}
			};
			/** Reset every in-view filter and ask the parent to clear its target filter. */
			const resetFilters = () => {
				setStatus("all");
				setTerm("");
				setAppliedTerm("");
				props.onResetTarget();
				props.onErrorCodeChange("");
			};
			const applyTerm = () => {
				setAppliedTerm(term.trim());
			};
			const clearTerm = () => {
				setTerm("");
				setAppliedTerm("");
			};
			const filtered = status !== "all" || appliedTerm.length > 0 || filters.target.length > 0 || filters.errorCode.length > 0;
			const errorChoices = filters.errorCode.length > 0 && !props.errorOptions.includes(filters.errorCode) ? [filters.errorCode, ...props.errorOptions] : props.errorOptions;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-view",
				children: [
					error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorBanner, {
						t,
						message: error,
						onRetry: () => {
							setRetryToken((current) => current + 1);
						}
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-filters dwsd-obs-recordsBar",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-statusSeg",
								role: "group",
								"aria-label": t("obsFilterStatus"),
								children: [
									{
										value: "all",
										labelKey: "obsAllStatuses"
									},
									{
										value: "ok",
										labelKey: "obsStatusOk"
									},
									{
										value: "fail",
										labelKey: "obsStatusFail"
									}
								].map((tab) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": status === tab.value,
									className: status === tab.value ? "dwsd-statusBtn dwsd-statusBtnOn" : "dwsd-statusBtn",
									onClick: () => {
										setStatus(tab.value);
									},
									children: t(tab.labelKey)
								}, tab.value))
							}),
							errorChoices.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dwsd-obs-filter",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-filterLabel",
									children: t("obsErrorFilter")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
									className: "dwsd-obs-input",
									value: filters.errorCode,
									onChange: (event) => {
										props.onErrorCodeChange(event.target.value);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: t("obsAllErrorCodes")
									}), errorChoices.map((code) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: code,
										children: code
									}, code))]
								})]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-obs-searchWrap",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-obs-searchIcon",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
											name: "search",
											size: 14
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: "dwsd-obs-input dwsd-obs-searchInput",
										type: "search",
										value: term,
										"aria-label": t("obsFilterQuery"),
										placeholder: t("obsFilterQueryHint"),
										onChange: (event) => {
											setTerm(event.target.value);
										},
										onKeyDown: (event) => {
											if (event.key === "Enter") applyTerm();
										}
									}),
									term.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dwsd-obs-searchClear",
										"aria-label": t("clearSearch"),
										onClick: clearTerm,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
											name: "x",
											size: 12
										})
									}) : null
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-obs-btn dwsd-obs-btnOn",
								onClick: applyTerm,
								children: t("obsApplyFilters")
							}),
							filtered ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-obs-btn",
								onClick: resetFilters,
								children: t("obsClearFilters")
							}) : null
						]
					}),
					loading && records.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TableSkeleton, { rows: 6 }) : records.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
						t,
						title: filtered ? t("obsEmptyFiltered") : t("obsEmpty"),
						hint: filtered ? t("obsEmptyFilteredHint") : t("obsEmptyHint"),
						...filtered ? {
							actionLabel: t("obsClearFilters"),
							onAction: resetFilters
						} : {}
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-obs-tableWrap dwsd-obs-recordsWrap",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
							className: "dwsd-obs-table",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("caption", {
									className: "dwsd-obs-caption",
									children: t("obsRecordsCaption")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "dwsd-obs-chevronCell",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-obs-caption",
											children: t("obsTableStatus")
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										children: t("obsTableTime")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										children: t("obsTableTarget")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										children: t("obsTableQuery")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "dwsd-obs-num",
										children: t("obsTableDuration")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "dwsd-obs-num",
										children: t("obsTableSources")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "dwsd-obs-num dwsd-obs-colSummary",
										children: t("obsTableSummary")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
										scope: "col",
										children: t("obsTableStatus")
									})
								] }) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: records.map((record) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecordRows, {
									t,
									record,
									open: expanded === record.id,
									onToggle: () => {
										setExpanded(expanded === record.id ? null : record.id);
									},
									onCopy: () => {
										copy(record);
									}
								}, record.id)) })
							]
						})
					}),
					records.length > 0 || total > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pager, {
						t,
						page,
						pageSize,
						total,
						loading,
						onPage: setPage,
						onPageSize: (size) => {
							setPageSize(size);
							setPage(1);
						}
					}) : null,
					toast !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-obs-toast",
						role: "status",
						children: toast
					}) : null
				]
			});
		}
		//#endregion
		//#region src/client/obs/data.tsx
		/** The data-management section. */
		function DataManagement(props) {
			const { t, storage, importProgress } = props;
			const progressRatio = importProgress !== null && importProgress.total > 0 ? Math.min(1, importProgress.done / importProgress.total) : null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs-dataView",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-obs-panelCard",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-obs-panelHead",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "dwsd-obs-sectionTitle",
								children: t("obsStorage")
							})
						}), storage !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-storageGrid",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-statTile",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statLabel",
										children: t("obsStorageSize")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statValue",
										children: bytesOf(storage.bytes)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-statTile",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statLabel",
										children: t("obsStorageRows")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statValue",
										children: numberOf(storage.rows)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-statTile",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statLabel",
										children: t("obsStorageSources")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statValue",
										children: numberOf(storage.sources)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dwsd-statTile dwsd-statTileWide",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statLabel",
										children: t("obsStorageRange")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-statValue dwsd-statTime",
										children: storage.oldest !== null && storage.newest !== null ? `${timeOf(storage.oldest).slice(0, -3)} ~ ${timeOf(storage.newest).slice(0, -3)}` : "—"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dwsd-obs-hint",
							children: t("obsNoData")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-obs-panelCard",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-panelHead",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-obs-sectionTitle",
									children: t("obsImport")
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-obs-hint",
								children: t("obsImportHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-dataFormRow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RangePicker, {
									className: "dwsd-obs-importRange",
									label: t("obsImportRange"),
									value: props.importRange,
									onChange: props.onImportRangeChange,
									t
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dwsd-obs-btn dwsd-obs-btnPrimary",
									disabled: props.importing,
									onClick: props.onImport,
									children: props.importing ? t("obsImporting") : t("obsImport")
								})]
							}),
							props.importing && importProgress !== null && progressRatio !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-importProgress",
								role: "status",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dwsd-meter",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-meterFill dwsd-meter-brand",
										style: { width: `${(progressRatio * 100).toFixed(1)}%` }
									})
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dwsd-obs-hint",
									children: t("obsImportProgress").replace("{done}", String(importProgress.done)).replace("{total}", String(importProgress.total))
								})]
							}) : props.importing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-obs-hint",
								children: t("obsImporting")
							}) : null,
							props.imported !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-dataResultBox",
								role: "status",
								children: props.imported
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-obs-panelCard",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-panelHead",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-obs-sectionTitle",
									children: t("obsExportTitle")
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-obs-hint",
								children: t("obsExportDesc")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-dataFormRow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									className: "dwsd-obs-btn",
									href: exportUrl("jsonl", props.filters),
									download: true,
									children: t("obsExportJsonl")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									className: "dwsd-obs-btn",
									href: exportUrl("csv", props.filters),
									download: true,
									children: t("obsExportCsv")
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dwsd-obs-panelCard dwsd-dangerCard",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dwsd-obs-panelHead",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-obs-sectionTitle dwsd-dangerTitle",
									children: t("obsClear")
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-obs-hint",
								children: t("obsClearHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-dataFormRow",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: "dwsd-obs-input dwsd-dangerInput",
									type: "text",
									value: props.clearText,
									placeholder: t("obsClearPlaceholder"),
									onChange: (event) => {
										props.onClearTextChange(event.target.value);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dwsd-obs-btn dwsd-btnDanger",
									disabled: props.clearText !== "DELETE" || props.clearing,
									onClick: props.onClear,
									children: t(props.clearing ? "obsClearing" : "obsClear")
								})]
							}),
							props.cleared !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-dataResultBox",
								role: "status",
								children: props.cleared
							}) : null
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/obs/page.tsx
		/**
		* 观测容器：持有跨视图共享的时间/target/错误码筛选、汇总与存储快照、导入与清空任务，
		* 并按外层工作台的 section 渲染「观测概览 / 搜索记录 / 数据管理」。
		*
		* `section` 由外层工作台导航控制；未传 `section` 时退化为内部自管视图，便于独立复用。
		*
		* @module dsh-web-search-diy/client/obs/page
		*/
		/** The observability page container. */
		function ObsPage({ t, section, onSectionChange }) {
			const [innerSection, setInnerSection] = react.useState("overview");
			const activeSection = section ?? innerSection;
			const [range, setRange] = react.useState(DEFAULT_RANGE);
			/** 导入范围与查询范围互相独立：各自持有自己的值。 */
			const [importRange, setImportRange] = react.useState(DEFAULT_RANGE);
			const [target, setTarget] = react.useState("");
			const [errorCode, setErrorCode] = react.useState("");
			const [includeTests, setIncludeTests] = react.useState(false);
			const [refreshToken, setRefreshToken] = react.useState(0);
			const [summary, setSummary] = react.useState(null);
			const [storage, setStorage] = react.useState(null);
			const [targetOptions, setTargetOptions] = react.useState([]);
			const [loading, setLoading] = react.useState(true);
			const [error, setError] = react.useState(null);
			const [clearText, setClearText] = react.useState("");
			const [clearing, setClearing] = react.useState(false);
			const [cleared, setCleared] = react.useState(null);
			const [importing, setImporting] = react.useState(false);
			const [importProgress, setImportProgress] = react.useState(null);
			const [imported, setImported] = react.useState(null);
			const filters = react.useMemo(() => ({
				range,
				target,
				includeTests,
				errorCode
			}), [
				range,
				target,
				includeTests,
				errorCode
			]);
			/** Load the summary and storage stats for the active filters. */
			const load = react.useCallback(async (signal) => {
				setLoading(true);
				setError(null);
				try {
					const nextSummary = await fetchSummary(filters, signal);
					setSummary(nextSummary);
					/** 存储状态是库级信息，不跟筛选；失败不影响概览。 */
					fetchStorage(signal).then(setStorage, () => void 0);
					/** 未筛选时刷新 target 选项；筛选后保留完整列表，避免选项随筛选收缩。 */
					if (filters.target.length === 0) setTargetOptions(nextSummary.byTarget.map((row) => row.target));
				} catch (cause) {
					if (!signal.aborted) setError(cause instanceof Error ? cause.message : String(cause));
				} finally {
					if (!signal.aborted) setLoading(false);
				}
			}, [filters]);
			react.useEffect(() => {
				const controller = new AbortController();
				load(controller.signal);
				return () => controller.abort();
			}, [load, refreshToken]);
			/** Reload from the toolbar or the error banner. */
			const refresh = () => {
				setRefreshToken((current) => current + 1);
			};
			/** Switch inner section locally and notify the outer workspace so its nav highlight follows. */
			const changeSection = (next) => {
				setInnerSection(next);
				onSectionChange?.(next);
			};
			/** Clear the target filter from the overview or the records page. */
			const clearTarget = () => {
				setTarget("");
			};
			/** Import historical web_search calls from local session logs, then poll its progress. */
			const runImport = async () => {
				setImporting(true);
				setImported(null);
				setImportProgress(null);
				setError(null);
				try {
					await startImport(importRange);
					for (;;) {
						const status = await fetchImportStatus();
						if (status.state === "running") {
							setImportProgress({
								done: status.done,
								total: status.total
							});
							await new Promise((resolve) => setTimeout(resolve, 600));
							continue;
						}
						if (status.state === "done" && status.result !== void 0) {
							const result = status.result;
							const done = t("obsImportDone").replace("{sessions}", String(result.sessions)).replace("{imported}", String(result.imported)).replace("{skipped}", String(result.skipped)).replace("{filtered}", String(result.filtered)).replace("{identified}", String(result.identified)).replace("{updated}", String(result.updated));
							/** 没有 JSONL 日志、却存在 SQLite 会话库时补一句存储形态，避免只看到“导入 0 条”。 */
							setImported(result.sessionStore === "sqlite" ? `${done} ${t("obsImportSqlite")}` : done);
							refresh();
							break;
						}
						if (status.state === "failed") throw new Error(status.error ?? "导入失败");
						break;
					}
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : String(cause));
				} finally {
					setImporting(false);
					setImportProgress(null);
				}
			};
			/** Delete every observation after the typed confirmation. */
			const clear = async () => {
				setClearing(true);
				try {
					const deleted = await clearObservations();
					setCleared(t("obsCleared").replace("{count}", String(deleted)));
					setClearText("");
					refresh();
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : String(cause));
				} finally {
					setClearing(false);
				}
			};
			const filtered = target.length > 0 || errorCode.length > 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-obs",
				children: [activeSection === "data" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-toolbarCard",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-obs-toolbar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-toolbarLeft",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RangePicker, {
									label: t("obsRange"),
									value: range,
									onChange: setRange,
									t
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dwsd-obs-filter",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-obs-filterLabel",
										children: t("obsTargetFilter")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										className: "dwsd-obs-input",
										value: target,
										onChange: (event) => {
											setTarget(event.target.value);
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "",
											children: t("obsAllTargets")
										}), (target.length > 0 && !targetOptions.includes(target) ? [target, ...targetOptions] : targetOptions).map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value,
											children: targetLabelOf(t, value)
										}, value))]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dwsd-obs-check",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: includeTests,
										onChange: (event) => {
											setIncludeTests(event.target.checked);
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("obsIncludeTests") })]
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-obs-toolbarRight",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dwsd-obs-btn",
									disabled: loading,
									onClick: refresh,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: loading ? "dwsd-spin" : void 0,
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
											name: "refresh",
											size: 13
										})
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(loading ? "obsRefreshing" : "obsRefresh") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									className: "dwsd-obs-btn",
									href: exportUrl("jsonl", filters),
									download: true,
									children: t("obsExportJsonl")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									className: "dwsd-obs-btn",
									href: exportUrl("csv", filters),
									download: true,
									children: t("obsExportCsv")
								})
							]
						})]
					}), filtered ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dwsd-filterChips",
						role: "group",
						"aria-label": t("obsClearFilters"),
						children: [
							target.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dwsd-filterChip",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsTargetFilter"),
									": ",
									targetLabelOf(t, target)
								] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dwsd-filterChipX",
									"aria-label": t("obsClearFilters"),
									onClick: clearTarget,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
										name: "x",
										size: 11
									})
								})]
							}) : null,
							errorCode.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dwsd-filterChip",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									t("obsErrorFilter"),
									": ",
									errorCode
								] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dwsd-filterChipX",
									"aria-label": t("obsClearFilters"),
									onClick: () => {
										setErrorCode("");
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
										name: "x",
										size: 11
									})
								})]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dwsd-obs-link",
								onClick: () => {
									setTarget("");
									setErrorCode("");
								},
								children: t("obsClearFilters")
							})
						]
					}) : null]
				}), activeSection === "overview" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Overview, {
					t,
					summary,
					loading,
					error,
					filtered,
					onRefresh: refresh,
					onOpenTarget: (next) => {
						setTarget(next);
						changeSection("records");
					},
					onOpenError: (code) => {
						setErrorCode(code);
						changeSection("records");
					},
					onClearFilters: () => {
						clearTarget();
						setErrorCode("");
					}
				}) : activeSection === "records" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-view",
					children: [error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorBanner, {
						t,
						message: error,
						onRetry: refresh
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Records, {
						t,
						filters,
						targetOptions,
						errorOptions: summary?.topErrors.map((item) => item.code) ?? [],
						refreshToken,
						onResetTarget: clearTarget,
						onErrorCodeChange: setErrorCode
					})]
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-obs-view",
					children: [error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ErrorBanner, {
						t,
						message: error,
						onRetry: refresh
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DataManagement, {
						t,
						filters,
						storage,
						importRange,
						onImportRangeChange: setImportRange,
						importing,
						importProgress,
						imported,
						onImport: () => {
							runImport();
						},
						clearText,
						onClearTextChange: setClearText,
						clearing,
						cleared,
						onClear: () => {
							clear();
						}
					})]
				})]
			});
		}
		//#endregion
		//#region src/client/navigation.ts
		let pendingView = null;
		let lastView = "config";
		const listeners = /* @__PURE__ */ new Set();
		/** Remember a view as the last visited one inside this browser session. */
		function rememberWorkspaceView(view) {
			lastView = view;
		}
		/** Initial view for a freshly mounted workspace when nothing was explicitly requested. */
		function initialWorkspaceView() {
			return lastView;
		}
		/** Ask the workspace to show `view` (used by card shortcuts and tests). */
		function requestWorkspaceView(view) {
			pendingView = view;
			lastView = view;
			for (const listener of [...listeners]) listener(view);
		}
		/** Consume a pending external navigation request, if any. */
		function consumeWorkspaceRequest() {
			const value = pendingView;
			pendingView = null;
			return value;
		}
		/** Subscribe a mounted workspace to external view requests. */
		function subscribeWorkspaceRequests(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		//#endregion
		//#region src/client/workspace.tsx
		/**
		* 插件工作台外壳：
		*   - `WorkspacePage`：注册到宿主 `main` 槽位的整页界面（内层左侧导航 + 宽屏内容区），
		*     包含「搜索设置」「观测概览」「搜索记录」「数据管理」四个直达目的地。
		*   - `CardPage`：注册到 `plugins.bundle.config` 的轻量入口卡片，一键跳到侧边栏整页面板；
		*     宿主没有 `layout.selectPanel` 时回退为内嵌完整工作台。
		*/
		const NAV_GROUPS = [{
			labelKey: "navGroupSearch",
			items: [{
				id: "config",
				icon: "sliders",
				labelKey: "navConfig",
				introKey: "configIntro"
			}]
		}, {
			labelKey: "navGroupObs",
			items: [
				{
					id: "overview",
					icon: "chart",
					labelKey: "navOverview",
					introKey: "overviewIntro"
				},
				{
					id: "records",
					icon: "list",
					labelKey: "navRecords",
					introKey: "recordsIntro"
				},
				{
					id: "data",
					icon: "database",
					labelKey: "obsDataManagement",
					introKey: "dataIntro"
				}
			]
		}];
		const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);
		/** The full-page workspace rendered for the `main` slot. */
		function WorkspacePage({ t }) {
			const [view, setView] = react.useState(() => consumeWorkspaceRequest() ?? initialWorkspaceView());
			const [activeSnapshot, setActiveSnapshot] = react.useState(null);
			const [revision, setRevision] = react.useState(0);
			const workRef = react.useRef(null);
			const tabRefs = react.useRef(/* @__PURE__ */ new Map());
			/** External requests (e.g. clicking a shortcut on the Plugins-page card while mounted). */
			react.useEffect(() => subscribeWorkspaceRequests((next) => {
				rememberWorkspaceView(next);
				setView(next);
			}), []);
			/** Lightweight snapshot for the sidebar footer's active-source card; refreshed after saves. */
			react.useEffect(() => {
				const controller = new AbortController();
				getJson(CONFIG_URL, controller.signal).then((data) => {
					if (!controller.signal.aborted && data !== null && typeof data === "object") setActiveSnapshot(data);
				}, () => {
					/** Footer summary is best-effort; the settings page reports its own load errors. */
				});
				return () => controller.abort();
			}, [revision]);
			react.useEffect(() => {
				const element = workRef.current;
				if (element !== null && typeof element.scrollTo === "function") element.scrollTo({ top: 0 });
			}, [view]);
			const selectView = (next) => {
				rememberWorkspaceView(next);
				setView(next);
			};
			const moveFocus = (event, index) => {
				if (![
					"ArrowDown",
					"ArrowUp",
					"ArrowRight",
					"ArrowLeft",
					"Home",
					"End"
				].includes(event.key)) return;
				event.preventDefault();
				const last = NAV_ITEMS.length - 1;
				const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowDown" || event.key === "ArrowRight" ? (index + 1) % NAV_ITEMS.length : (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
				const target = NAV_ITEMS[nextIndex];
				selectView(target.id);
				tabRefs.current.get(target.id)?.focus();
			};
			const active = activeSnapshot;
			const activeSelection = active?.selection;
			const activeId = activeSelection !== void 0 ? `${activeSelection.vendor}/${activeSelection.protocol}` : "";
			const activeEntry = active?.catalog?.find((item) => item.id === activeId);
			const activeLabel = activeSelection !== void 0 ? `${vendorLabel(t, activeSelection.vendor)} · ${protocolLabel(t, activeSelection.protocol)}` : t("loading");
			const activeKeyConfigured = activeSelection !== void 0 ? active?.credentials?.[activeSelection.vendor] ?? active?.keyConfigured ?? false : false;
			const activeNav = NAV_ITEMS.find((item) => item.id === view) ?? NAV_ITEMS[0];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dwsd-root dwsd-shell",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("aside", {
					className: "dwsd-sidenav",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-brand",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dwsd-brandMark",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PluginMark, { size: 28 })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-brandText",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
									className: "dwsd-brandTitle",
									children: t("sidebarTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dwsd-brandSub",
									children: "dsh-web-search-diy"
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("nav", {
							className: "dwsd-nav",
							"aria-label": t("tabNav"),
							children: NAV_GROUPS.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-navGroup",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dwsd-navGroupLabel",
									children: t(group.labelKey)
								}), group.items.map((item) => {
									const index = NAV_ITEMS.indexOf(item);
									const on = view === item.id;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										ref: (node) => {
											tabRefs.current.set(item.id, node);
										},
										type: "button",
										"aria-current": on ? "page" : void 0,
										className: on ? "dwsd-navItem dwsd-navItemOn" : "dwsd-navItem",
										onClick: () => {
											selectView(item.id);
										},
										onKeyDown: (event) => {
											moveFocus(event, index);
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-navIcon",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
												name: item.icon,
												size: 16
											})
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dwsd-navLabel",
											children: t(item.labelKey)
										})]
									}, item.id);
								})]
							}, group.labelKey))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-sideFoot",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dwsd-sideActive",
								onClick: () => {
									selectView("config");
								},
								title: t("navConfig"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-sideActiveLabel",
										children: t("activeSource")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-sideActiveValue",
										children: active === null ? "…" : activeLabel
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dwsd-sideActiveMeta",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: activeKeyConfigured ? "dwsd-statusDot dwsd-statusDotOk" : "dwsd-statusDot dwsd-statusDotWarn",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: active === null ? "—" : activeKeyConfigured ? t("keyConfiguredShort") : t("keyMissingShort") })]
									}),
									activeEntry !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dwsd-sideActiveTarget",
										children: activeEntry.id
									}) : null
								]
							})
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-workarea",
					ref: workRef,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "dwsd-viewHead",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-viewHeadText",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: "dwsd-viewTitle",
								children: t(activeNav.labelKey)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dwsd-viewDesc",
								children: t(activeNav.introKey)
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dwsd-viewHeadSide",
							children: view === "config" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dwsd-btn",
								onClick: () => {
									selectView("overview");
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "chart",
									size: 14
								}), t("openObsShortcut")]
							}) : view !== "data" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dwsd-btn",
								onClick: () => {
									selectView("config");
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "sliders",
									size: 14
								}), t("navConfig")]
							}) : null
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dwsd-viewBody",
						children: view === "config" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigPage, {
							t,
							onSaved: () => {
								setRevision((value) => value + 1);
							},
							onOpenObs: () => {
								selectView("overview");
							}
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ObsPage, {
							t,
							section: view,
							onSectionChange: selectView
						})
					}, view === "config" ? "view-config" : "view-obs")]
				})]
			});
		}
		/** Compact card inside 插件 → 本插件 → 设置, redirecting to the wide sidebar workspace. */
		function CardPage({ t, openPanel }) {
			const [inlineFallback, setInlineFallback] = react.useState(false);
			const go = (view) => {
				if (openPanel === void 0 || !openPanel(view)) setInlineFallback(true);
			};
			if (inlineFallback || openPanel === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dwsd-inlineFallback",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkspacePage, { t })
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dwsd-root dwsd-entryCardWrap",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dwsd-entryCard",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-entryHead",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dwsd-entryMark",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PluginMark, { size: 38 })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dwsd-entryText",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "dwsd-entryTitle",
									children: t("cardEntryTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dwsd-entryDesc",
									children: t("cardEntryDesc")
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-entryActions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dwsd-btn dwsd-btnPrimary dwsd-btnLg",
								onClick: () => {
									go("config");
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "sliders",
									size: 15
								}), t("cardOpenConfig")]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dwsd-btn dwsd-btnLg",
								onClick: () => {
									go("overview");
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "chart",
									size: 15
								}), t("cardOpenObs")]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dwsd-entryHintBox",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								name: "sparkle",
								size: 14
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("cardPinHint") })]
						})
					]
				})
			});
		}
		/** 设置/工作台样式与观测页样式在同一个 style 标签里注入。 */
		const CARD_CSS = "\n.dwsd-root {\n	--dwsd-text: var(--dsw-alias-label-primary, #171a21);\n	--dwsd-text-2: var(--dsw-alias-label-secondary, #4b5563);\n	--dwsd-text-3: var(--dsw-alias-label-tertiary, #788292);\n	--dwsd-text-disabled: var(--dsw-alias-label-dimmed, #aab2bf);\n	--dwsd-page: var(--dsw-alias-bg-base, #ffffff);\n	--dwsd-surface: var(--dsw-alias-bg-layer-2, #ffffff);\n	--dwsd-surface-2: color-mix(in srgb, var(--dwsd-text) 3.2%, var(--dwsd-surface));\n	--dwsd-surface-3: color-mix(in srgb, var(--dwsd-text) 6%, var(--dwsd-surface));\n	--dwsd-hover: color-mix(in srgb, var(--dwsd-text) 4.5%, var(--dwsd-surface));\n	--dwsd-input-bg: var(--dsw-alias-bg-base, #ffffff);\n	--dwsd-canvas: color-mix(in srgb, #5279f4 2.4%, var(--dwsd-page));\n	--dwsd-sidenav-bg: color-mix(in srgb, #5279f4 3.2%, var(--dwsd-page));\n	--dwsd-border-subtle: var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.06));\n	--dwsd-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));\n	--dwsd-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.14));\n\n	--dwsd-brand: #5279f4;\n	--dwsd-brand-strong: #3f63e6;\n	--dwsd-brand-soft: color-mix(in srgb, var(--dwsd-brand) 10%, transparent);\n	--dwsd-brand-softer: color-mix(in srgb, var(--dwsd-brand) 5%, transparent);\n	--dwsd-brand-line: color-mix(in srgb, var(--dwsd-brand) 42%, transparent);\n	--dwsd-brand-ring: 0 0 0 3px color-mix(in srgb, var(--dwsd-brand) 18%, transparent);\n	--dwsd-btn-bg: #5279f4;\n	--dwsd-btn-hover: #4368e6;\n	--dwsd-btn-ink: #ffffff;\n\n	--dwsd-ok: var(--dsw-alias-state-success-primary, #16a34a);\n	--dwsd-ok-ink: #15803d;\n	--dwsd-ok-soft: color-mix(in srgb, var(--dwsd-ok) 11%, transparent);\n	--dwsd-warn: var(--dsw-alias-state-warn-primary, #d97706);\n	--dwsd-warn-ink: #b45309;\n	--dwsd-warn-soft: color-mix(in srgb, var(--dwsd-warn) 13%, transparent);\n	--dwsd-danger: var(--dsw-alias-state-error-primary, #dc2626);\n	--dwsd-danger-soft: color-mix(in srgb, var(--dwsd-danger) 10%, transparent);\n	--dwsd-danger-line: color-mix(in srgb, var(--dwsd-danger) 30%, transparent);\n\n	--dwsd-radius: 12px;\n	--dwsd-radius-lg: 14px;\n	--dwsd-mono: ui-monospace, \"SF Mono\", \"JetBrains Mono\", Menlo, Consolas, monospace;\n	--dwsd-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);\n	--dwsd-shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 2px 8px -4px rgba(15, 23, 42, 0.06);\n	--dwsd-shadow-pop: 0 12px 32px -8px rgba(15, 23, 42, 0.2), 0 2px 8px rgba(15, 23, 42, 0.08);\n	--dwsd-shadow-dock: 0 4px 24px -6px rgba(15, 23, 42, 0.14), 0 1px 4px rgba(15, 23, 42, 0.06);\n\n	color: var(--dwsd-text);\n	font-family: var(--dsw-font-family-sans, inherit);\n	-webkit-font-smoothing: antialiased;\n}\nbody[data-ds-dark-theme] .dwsd-root {\n	--dwsd-brand: #7c96ff;\n	--dwsd-brand-strong: #8ea4ff;\n	--dwsd-btn-bg: #4b72ee;\n	--dwsd-btn-hover: #3d63dd;\n	--dwsd-canvas: color-mix(in srgb, #5279f4 3.5%, var(--dwsd-page));\n	--dwsd-sidenav-bg: color-mix(in srgb, #5279f4 5%, var(--dwsd-page));\n	--dwsd-ok-ink: #4ade80;\n	--dwsd-warn-ink: #fbbf24;\n	--dwsd-danger: var(--dsw-alias-state-error-primary, #f87171);\n	--dwsd-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.24);\n	--dwsd-shadow-card: 0 1px 2px rgba(0, 0, 0, 0.22);\n	--dwsd-shadow-pop: 0 16px 40px rgba(0, 0, 0, 0.45);\n	--dwsd-shadow-dock: 0 6px 28px rgba(0, 0, 0, 0.38), 0 1px 4px rgba(0, 0, 0, 0.3);\n	color-scheme: dark;\n}\n.dwsd-root *, .dwsd-root *::before, .dwsd-root *::after { box-sizing: border-box; }\n.dwsd-root :is(button, a, input, select, summary):focus-visible {\n	outline: 2px solid var(--dwsd-brand);\n	outline-offset: 2px;\n}\n\n/* ============================== 通用按钮 ============================== */\n.dwsd-btn {\n	appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;\n	height: 34px; padding: 0 13px; border-radius: 9px;\n	border: 1px solid var(--dwsd-border-strong);\n	background: var(--dwsd-surface); color: var(--dwsd-text-2);\n	font: inherit; font-size: 13px; font-weight: 500; line-height: 1;\n	text-decoration: none; white-space: nowrap; cursor: pointer;\n	box-shadow: var(--dwsd-shadow-sm);\n	transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-btn:hover:not(:disabled) { background: var(--dwsd-hover); color: var(--dwsd-text); border-color: var(--dwsd-border-strong); }\n.dwsd-btn:active:not(:disabled) { transform: translateY(0.5px); }\n.dwsd-btn:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }\n.dwsd-btnPrimary, .dwsd-btnPrimary.dwsd-discard {\n	background: var(--dwsd-btn-bg); border-color: transparent; color: var(--dwsd-btn-ink);\n	box-shadow: 0 1px 2px rgba(63, 99, 230, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.14);\n}\n.dwsd-btnPrimary:hover:not(:disabled), .dwsd-btnPrimary.dwsd-discard:hover:not(:disabled) {\n	background: var(--dwsd-btn-hover); border-color: transparent; color: var(--dwsd-btn-ink);\n}\n.dwsd-btnSmall { height: 28px; padding: 0 10px; font-size: 12px; border-radius: 7px; }\n.dwsd-btnLg { height: 38px; padding: 0 18px; font-size: 13.5px; border-radius: 10px; }\n.dwsd-btnGhost { background: transparent; border-color: transparent; box-shadow: none; }\n\n/* ============================== 标签 / 徽标 ============================== */\n.dwsd-tag {\n	display: inline-flex; align-items: center; gap: 3px; flex: none;\n	padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 18px;\n	background: var(--dwsd-surface-3); color: var(--dwsd-text-2); white-space: nowrap;\n}\n.dwsd-tagBrand, .dwsd-tag-full, .dwsd-tag-custom { background: var(--dwsd-brand-soft); color: var(--dwsd-brand); }\n.dwsd-tagWarn, .dwsd-tag-degraded { background: var(--dwsd-warn-soft); color: var(--dwsd-warn-ink); }\n.dwsd-tagBad, .dwsd-tag-unsupported { background: var(--dwsd-danger-soft); color: var(--dwsd-danger); }\n\n/* ============================== 工作台外壳 ============================== */\n.dwsd-shell {\n	display: grid; grid-template-columns: 210px minmax(0, 1fr);\n	height: 100%; min-height: 0; min-width: 0; width: 100%;\n	background: var(--dwsd-canvas);\n}\n.dwsd-sidenav {\n	display: flex; flex-direction: column; gap: 22px; min-height: 0; overflow-y: auto;\n	padding: 22px 14px 16px;\n	border-right: 1px solid var(--dwsd-border);\n	background: var(--dwsd-sidenav-bg);\n	scrollbar-width: thin;\n}\n.dwsd-brand { display: flex; align-items: center; gap: 10px; padding: 0 4px; min-width: 0; }\n.dwsd-brandMark {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 40px; height: 40px; border-radius: 11px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: 0 6px 16px -8px rgba(82, 121, 244, 0.35);\n}\n.dwsd-brandText { min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.dwsd-brandTitle { margin: 0; font-size: 14.5px; font-weight: 650; line-height: 1.3; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dwsd-brandSub { margin: 0; font-size: 10px; font-family: var(--dwsd-mono); color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n.dwsd-nav { display: flex; flex-direction: column; gap: 20px; }\n.dwsd-navGroup { display: flex; flex-direction: column; gap: 3px; }\n.dwsd-navGroupLabel {\n	padding: 0 10px 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em;\n	color: var(--dwsd-text-3); user-select: none;\n}\n.dwsd-navItem {\n	position: relative; display: flex; align-items: center; gap: 10px; width: 100%;\n	padding: 9px 11px; border-radius: 9px;\n	border: 1px solid transparent; background: transparent;\n	color: var(--dwsd-text-2); font: inherit; font-size: 13px; font-weight: 500;\n	text-align: left; cursor: pointer;\n	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-navItem:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }\n.dwsd-navItemOn, .dwsd-navItemOn:hover {\n	background: var(--dwsd-surface); border-color: var(--dwsd-border);\n	color: var(--dwsd-brand); font-weight: 600;\n	box-shadow: var(--dwsd-shadow-card);\n}\n.dwsd-navIcon { display: inline-flex; flex: none; color: var(--dwsd-text-3); }\n.dwsd-navItem:hover .dwsd-navIcon { color: var(--dwsd-text-2); }\n.dwsd-navItemOn .dwsd-navIcon, .dwsd-navItemOn:hover .dwsd-navIcon { color: var(--dwsd-brand); }\n.dwsd-navLabel { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n.dwsd-sideFoot { margin-top: auto; padding-top: 14px; border-top: 1px solid var(--dwsd-border); }\n.dwsd-sideActive {\n	appearance: none; width: 100%; text-align: left; cursor: pointer; font: inherit;\n	display: flex; flex-direction: column; gap: 6px; min-width: 0;\n	padding: 11px 12px; border-radius: 11px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-sm);\n	transition: border-color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-sideActive:hover { border-color: var(--dwsd-brand-line); box-shadow: var(--dwsd-shadow-card); }\n.dwsd-sideActiveLabel { font-size: 11px; color: var(--dwsd-text-3); font-weight: 500; }\n.dwsd-sideActiveValue { font-size: 13px; font-weight: 600; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dwsd-sideActiveMeta { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--dwsd-text-2); }\n.dwsd-statusDot { width: 7px; height: 7px; border-radius: 50%; flex: none; }\n.dwsd-statusDotOk { background: var(--dwsd-ok); }\n.dwsd-statusDotWarn { background: var(--dwsd-warn); }\n.dwsd-sideActiveTarget { font-family: var(--dwsd-mono); font-size: 11px; color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n.dwsd-workarea {\n	min-width: 0; min-height: 0; overflow-y: auto;\n	padding: 22px 32px 40px;\n	scrollbar-width: thin;\n}\n.dwsd-viewHead {\n	position: sticky; top: -22px; z-index: 12;\n	display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;\n	margin: -4px 0 18px; padding: 8px 2px 14px;\n	background: var(--dwsd-canvas);\n	border-bottom: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-viewHeadText { min-width: 0; display: flex; flex-direction: column; gap: 5px; }\n.dwsd-viewTitle { margin: 0; font-size: 20px; font-weight: 660; line-height: 1.3; letter-spacing: -0.01em; color: var(--dwsd-text); }\n.dwsd-viewDesc { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--dwsd-text-2); }\n.dwsd-viewHeadSide { display: flex; align-items: center; gap: 8px; flex: none; padding-top: 4px; }\n.dwsd-viewBody { display: flex; flex-direction: column; min-width: 0; max-width: 1160px; }\n\n/* ============================== 面板与表单网格 ============================== */\n.dwsd-body { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding-bottom: 12px; }\n.dwsd-panel {\n	display: flex; flex-direction: column; gap: 16px; min-width: 0;\n	padding: 20px 22px; border-radius: var(--dwsd-radius-lg);\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-card);\n}\n.dwsd-panelHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; min-width: 0; }\n.dwsd-panelHead > div { min-width: 0; display: flex; flex-direction: column; gap: 4px; }\n.dwsd-panelTitle { margin: 0; font-size: 14.5px; font-weight: 650; line-height: 1.4; color: var(--dwsd-text); }\n.dwsd-panelDesc { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dwsd-text-3); }\n.dwsd-titleWithIcon { flex-direction: row !important; align-items: flex-start; gap: 10px !important; }\n.dwsd-panelIcon {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 30px; height: 30px; border-radius: 8px;\n	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);\n}\n.dwsd-titleWithIcon > div { display: flex; flex-direction: column; gap: 4px; }\n.dwsd-docLink {\n	display: inline-flex; align-items: center; gap: 4px; flex: none;\n	color: var(--dwsd-brand); font-size: 12.5px; font-weight: 500; text-decoration: none;\n	padding: 4px 8px; border-radius: 6px;\n}\n.dwsd-docLink:hover { background: var(--dwsd-brand-soft); }\n\n.dwsd-contextBanner {\n	display: flex; align-items: center; gap: 10px; flex-wrap: wrap;\n	padding: 10px 14px; border-radius: 11px;\n	background: var(--dwsd-brand-softer); border: 1px solid var(--dwsd-brand-line);\n}\n.dwsd-contextBannerIcon { display: inline-flex; color: var(--dwsd-brand); flex: none; }\n.dwsd-contextBannerText { flex: 1; min-width: 200px; margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--dwsd-text); }\n\n.dwsd-formGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 16px 20px; align-items: start; }\n.dwsd-span2 { grid-column: 1 / -1; min-width: 0; }\n.dwsd-credGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 16px 20px; align-items: start; }\n.dwsd-refChainRow {\n	display: flex; align-items: center; gap: 8px; flex-wrap: wrap;\n	padding: 8px 12px; border-radius: 9px;\n	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-refChainLabel { font-size: 12px; color: var(--dwsd-text-3); flex: none; }\n.dwsd-refChainValue {\n	font-family: var(--dwsd-mono); font-size: 12px; color: var(--dwsd-text-2);\n	background: transparent; padding: 0; word-break: break-all;\n}\n.dwsd-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }\n.dwsd-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 20px; }\n.dwsd-label { color: var(--dwsd-text); font-size: 13px; font-weight: 550; line-height: 1.4; min-width: 0; }\n.dwsd-badges { display: inline-flex; align-items: center; gap: 6px; flex: none; }\n.dwsd-badge {\n	padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 18px;\n	background: var(--dwsd-surface-3); color: var(--dwsd-text-2); white-space: nowrap;\n}\n.dwsd-badgeOk { background: var(--dwsd-ok-soft); color: var(--dwsd-ok-ink); }\n.dwsd-badgeMuted { background: var(--dwsd-surface-3); color: var(--dwsd-text-3); }\n.dwsd-input {\n	width: 100%; height: 36px; padding: 0 11px;\n	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;\n	background: var(--dwsd-input-bg); color: var(--dwsd-text);\n	font: inherit; font-size: 13px; line-height: 1.4;\n	transition: border-color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-input::placeholder { color: var(--dwsd-text-3); opacity: 0.75; }\n.dwsd-input:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dwsd-brand) 35%, var(--dwsd-border-strong)); }\n.dwsd-input:focus, .dwsd-input:focus-visible { outline: none; border-color: var(--dwsd-brand); box-shadow: var(--dwsd-brand-ring); }\n.dwsd-input:disabled { background: var(--dwsd-surface-2); color: var(--dwsd-text-3); cursor: not-allowed; }\n.dwsd-inputInvalid, .dwsd-inputInvalid:focus { border-color: var(--dwsd-danger); }\n.dwsd-inputInvalid:focus { box-shadow: 0 0 0 3px var(--dwsd-danger-soft); }\nselect.dwsd-input { cursor: pointer; padding-right: 8px; }\n.dwsd-hint { margin: 0; color: var(--dwsd-text-3); font-size: 12px; line-height: 1.55; }\n.dwsd-invalid { margin: 0; color: var(--dwsd-danger); font-size: 12px; line-height: 1.5; }\n\n.dwsd-secretWrap { position: relative; display: flex; align-items: center; min-width: 0; }\n.dwsd-secretInput { padding-right: 38px; }\n.dwsd-secretToggle {\n	position: absolute; right: 5px; top: 50%; transform: translateY(-50%);\n	display: inline-flex; align-items: center; justify-content: center;\n	width: 28px; height: 28px; border: 0; border-radius: 6px;\n	background: transparent; color: var(--dwsd-text-3); cursor: pointer;\n}\n.dwsd-secretToggle:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }\n\n.dwsd-combo { position: relative; display: flex; align-items: center; min-width: 0; }\n.dwsd-combo .dwsd-input { padding-right: 36px; }\n.dwsd-comboToggle {\n	position: absolute; right: 4px; top: 50%; transform: translateY(-50%);\n	display: inline-flex; align-items: center; justify-content: center;\n	width: 28px; height: 28px; border: 0; border-radius: 6px;\n	background: transparent; color: var(--dwsd-text-3); cursor: pointer;\n}\n.dwsd-comboToggle:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }\n.dwsd-comboList {\n	position: absolute; top: calc(100% + 5px); left: 0; right: 0; z-index: 40;\n	max-height: 248px; overflow-y: auto; margin: 0; padding: 4px; list-style: none;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-strong);\n	border-radius: 10px; box-shadow: var(--dwsd-shadow-pop);\n}\n.dwsd-comboList button {\n	display: block; width: 100%; text-align: left; border: 0; border-radius: 6px;\n	background: transparent; color: var(--dwsd-text); font: inherit; font-size: 12.5px;\n	padding: 7px 9px; cursor: pointer; font-family: var(--dwsd-mono); word-break: break-all;\n}\n.dwsd-comboList button:hover { background: var(--dwsd-hover); }\n\n.dwsd-pillGroup { display: flex; flex-wrap: wrap; gap: 7px; }\n.dwsd-pill {\n	position: relative; display: inline-flex; align-items: center; cursor: pointer; user-select: none;\n	padding: 5px 11px; border-radius: 999px; font-size: 12.5px; line-height: 1.4;\n	background: var(--dwsd-surface-2); color: var(--dwsd-text-2);\n	border: 1px solid var(--dwsd-border); transition: all 140ms ease;\n}\n.dwsd-pill:hover { border-color: var(--dwsd-brand-line); color: var(--dwsd-text); }\n.dwsd-pillOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 550; }\n.dwsd-pillDisabled { opacity: 0.45; cursor: not-allowed; }\n.dwsd-pillInput { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }\n.dwsd-pill:has(.dwsd-pillInput:focus-visible) { outline: 2px solid var(--dwsd-brand); outline-offset: 2px; }\n\n.dwsd-switchRow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 22px; }\n.dwsd-switch {\n	box-sizing: border-box; position: relative; flex: none;\n	width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px;\n	background: color-mix(in srgb, var(--dwsd-text) 18%, transparent);\n	cursor: pointer; transition: background-color 160ms ease;\n}\n.dwsd-switchOn { background: var(--dwsd-btn-bg); }\n.dwsd-switch:disabled { opacity: 0.45; cursor: not-allowed; }\n.dwsd-thumb {\n	display: block; width: 16px; height: 16px; border-radius: 50%; background: #ffffff;\n	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22); transition: transform 160ms ease;\n}\n.dwsd-switchOn .dwsd-thumb { transform: translateX(16px); }\n\n/* ============================== 三层选择 ============================== */\n.dwsd-radioNative { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }\n.dwsd-shapeGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px; }\n.dwsd-shapeCard {\n	position: relative; display: flex; align-items: flex-start; gap: 12px; cursor: pointer;\n	padding: 16px; border-radius: 12px;\n	background: var(--dwsd-surface-2); border: 1.5px solid var(--dwsd-border);\n	transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;\n}\n.dwsd-shapeCard:hover { border-color: var(--dwsd-brand-line); background: var(--dwsd-surface); }\n.dwsd-shapeCardOn, .dwsd-shapeCardOn:hover {\n	background: var(--dwsd-surface); border-color: var(--dwsd-brand);\n	box-shadow: var(--dwsd-brand-ring);\n}\n.dwsd-shapeCard:has(.dwsd-radioNative:focus-visible), .dwsd-vendorCard:has(.dwsd-radioNative:focus-visible), .dwsd-segItem:has(.dwsd-radioNative:focus-visible) {\n	outline: 2px solid var(--dwsd-brand); outline-offset: 2px;\n}\n.dwsd-shapeIcon {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 38px; height: 38px; border-radius: 10px;\n	background: var(--dwsd-surface); color: var(--dwsd-text-3);\n	border: 1px solid var(--dwsd-border); transition: all 150ms ease;\n}\n.dwsd-shapeIconOn { background: var(--dwsd-brand-soft); color: var(--dwsd-brand); border-color: transparent; }\n.dwsd-shapeText { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }\n.dwsd-shapeTitleRow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\n.dwsd-shapeTitle { font-size: 14px; font-weight: 620; color: var(--dwsd-text); }\n.dwsd-shapeDesc { font-size: 12px; line-height: 1.55; color: var(--dwsd-text-3); }\n.dwsd-radioDot {\n	position: relative; flex: none; width: 18px; height: 18px; margin-top: 2px;\n	border-radius: 50%; border: 1.5px solid var(--dwsd-border-strong); background: var(--dwsd-surface);\n}\n.dwsd-radioDotOn { border-color: var(--dwsd-brand); }\n.dwsd-radioDotOn::after {\n	content: \"\"; position: absolute; inset: 3px; border-radius: 50%; background: var(--dwsd-brand);\n}\n\n.dwsd-segBar {\n	display: inline-flex; align-self: flex-start; flex-wrap: wrap; gap: 4px;\n	padding: 4px; border-radius: 11px; background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-segItem {\n	position: relative; display: inline-flex; align-items: center; justify-content: center;\n	padding: 7px 16px; border-radius: 8px; cursor: pointer; user-select: none;\n	color: var(--dwsd-text-2); font-size: 13px; font-weight: 500;\n	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-segItem:hover { color: var(--dwsd-text); }\n.dwsd-segItemOn { background: var(--dwsd-surface); color: var(--dwsd-brand); font-weight: 600; box-shadow: var(--dwsd-shadow-sm); }\n\n.dwsd-vendorGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 10px; }\n.dwsd-vendorCard {\n	position: relative; display: flex; flex-direction: column; gap: 9px; min-width: 0; cursor: pointer;\n	padding: 13px 14px; border-radius: 12px;\n	background: var(--dwsd-surface-2); border: 1.5px solid var(--dwsd-border);\n	transition: border-color 150ms ease, background-color 150ms ease, transform 150ms ease, box-shadow 150ms ease;\n}\n.dwsd-vendorCard:hover { background: var(--dwsd-surface); border-color: var(--dwsd-brand-line); transform: translateY(-1px); }\n.dwsd-vendorCardOn, .dwsd-vendorCardOn:hover {\n	background: var(--dwsd-surface); border-color: var(--dwsd-brand);\n	box-shadow: 0 4px 14px -6px rgba(82, 121, 244, 0.25);\n}\n.dwsd-vendorTop { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }\n.dwsd-vendorBadge {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	border-radius: 9px; border: 1px solid transparent;\n	font-size: 12px; font-weight: 700; letter-spacing: -0.02em; line-height: 1;\n}\n.dwsd-vendorTags { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }\n.dwsd-vendorNameRow { display: flex; align-items: center; gap: 7px; min-width: 0; }\n.dwsd-vendorName { font-size: 13.5px; font-weight: 620; color: var(--dwsd-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dwsd-savedDot { width: 6px; height: 6px; border-radius: 50%; background: var(--dwsd-ok); flex: none; }\n.dwsd-vendorMeta { font-family: var(--dwsd-mono); font-size: 11px; color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dwsd-vendorReason {\n	font-size: 11.5px; line-height: 1.45; color: var(--dwsd-warn-ink);\n	display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;\n}\n\n.dwsd-subDetails { border-top: 1px dashed var(--dwsd-border); padding-top: 10px; }\n.dwsd-subDetails > summary {\n	cursor: pointer; font-size: 12.5px; color: var(--dwsd-text-3); list-style-position: inside;\n	padding: 2px 0; border-radius: 6px; user-select: none;\n}\n.dwsd-subDetails > summary:hover { color: var(--dwsd-text); }\n.dwsd-subDetailsBody { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }\n.dwsd-notice { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dwsd-text-3); }\n\n.dwsd-callout {\n	display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 10px;\n	background: var(--dwsd-brand-softer); color: var(--dwsd-text-2); font-size: 12.5px; line-height: 1.55;\n	border: 1px solid var(--dwsd-brand-line);\n}\n.dwsd-callout svg { flex: none; margin-top: 2px; color: var(--dwsd-brand); }\n\n.dwsd-templateBox { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 12px; background: var(--dwsd-surface-2); border: 1px dashed var(--dwsd-border); }\n.dwsd-templateRow { display: flex; align-items: flex-start; gap: 12px; flex-wrap: wrap; }\n.dwsd-templateSelect { flex: 1; min-width: 240px; }\n.dwsd-templateReset { flex: none; margin-top: 27px; }\n.dwsd-templateChips { display: flex; flex-wrap: wrap; gap: 6px; }\n.dwsd-chip {\n	appearance: none; cursor: pointer; font: inherit; font-size: 12px; line-height: 1.4;\n	padding: 3px 10px; border-radius: 999px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border); color: var(--dwsd-text-2);\n	transition: all 130ms ease;\n}\n.dwsd-chip:hover { border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); }\n.dwsd-chipOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 550; }\n.dwsd-confirmBox {\n	display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;\n	padding: 10px 12px; border-radius: 9px;\n	background: var(--dwsd-warn-soft); border: 1px solid color-mix(in srgb, var(--dwsd-warn) 28%, transparent);\n}\n.dwsd-confirmText { font-size: 12.5px; color: var(--dwsd-text); line-height: 1.5; flex: 1; min-width: 180px; }\n.dwsd-confirmActions { display: flex; align-items: center; gap: 8px; flex: none; }\n\n/* ============================== 高级选项 ============================== */\n.dwsd-advanced { padding: 0; gap: 0; }\n.dwsd-advancedSummary {\n	display: flex; align-items: center; gap: 12px; cursor: pointer; list-style: none;\n	padding: 18px 22px; user-select: none; border-radius: var(--dwsd-radius-lg);\n}\n.dwsd-advancedSummary::-webkit-details-marker { display: none; }\n.dwsd-advancedSummary:hover { background: color-mix(in srgb, var(--dwsd-text) 1.5%, transparent); border-radius: var(--dwsd-radius-lg); }\n.dwsd-advancedChevron { display: inline-flex; color: var(--dwsd-text-3); transition: transform 160ms ease; flex: none; }\n.dwsd-advanced[open] .dwsd-advancedChevron { transform: rotate(90deg); }\n.dwsd-advancedTitleWrap { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }\n.dwsd-advancedBadges { display: inline-flex; align-items: center; gap: 6px; flex: none; }\n.dwsd-advancedBody { padding: 0 22px 22px; border-top: 1px solid var(--dwsd-border-subtle); }\n.dwsd-advancedBody .dwsd-formGrid { padding-top: 18px; }\n\n/* ============================== 测试结果与吸底操作栏 ============================== */\n.dwsd-testCard {\n	display: flex; flex-direction: column; gap: 10px;\n	padding: 13px 16px; border-radius: 12px; border: 1px solid;\n}\n.dwsd-testOk { background: var(--dwsd-ok-soft); border-color: color-mix(in srgb, var(--dwsd-ok) 28%, transparent); }\n.dwsd-testWarn { background: var(--dwsd-warn-soft); border-color: color-mix(in srgb, var(--dwsd-warn) 30%, transparent); }\n.dwsd-testHead { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; min-width: 0; }\n.dwsd-testIcon { display: inline-flex; flex: none; }\n.dwsd-testOk .dwsd-testIcon { color: var(--dwsd-ok-ink); }\n.dwsd-testWarn .dwsd-testIcon { color: var(--dwsd-warn-ink); }\n.dwsd-testSummary { font-size: 13px; font-weight: 550; color: var(--dwsd-text); line-height: 1.5; word-break: break-word; flex: 1; min-width: 180px; }\n.dwsd-testTarget { font-family: var(--dwsd-mono); font-size: 11.5px; color: var(--dwsd-text-3); }\n.dwsd-testPreview {\n	margin: 0; padding: 9px 12px; border-radius: 8px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);\n	font: inherit; font-size: 12px; line-height: 1.6; color: var(--dwsd-text-2);\n	white-space: pre-wrap; word-break: break-word; max-height: 160px; overflow-y: auto;\n}\n\n.dwsd-bottomDock { position: sticky; bottom: 12px; z-index: 14; display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }\n.dwsd-actionBar {\n	display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;\n	padding: 10px 14px; border-radius: 13px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-dock);\n}\n.dwsd-actionStatus { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }\n.dwsd-actionButtons { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }\n.dwsd-dirtyPill {\n	display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 500;\n	color: var(--dwsd-warn-ink); background: var(--dwsd-warn-soft);\n	padding: 4px 11px; border-radius: 999px;\n}\n.dwsd-dirtyDot { width: 7px; height: 7px; border-radius: 50%; background: var(--dwsd-warn); }\n.dwsd-cleanPill { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dwsd-text-3); padding-left: 2px; }\n.dwsd-invalidInline { font-size: 12px; color: var(--dwsd-danger); }\n.dwsd-failed {\n	margin: 0; padding: 10px 14px; border-radius: 10px;\n	background: var(--dwsd-danger-soft); border: 1px solid var(--dwsd-danger-line);\n	color: var(--dwsd-danger); font-size: 12.5px; line-height: 1.5; word-break: break-word;\n	box-shadow: var(--dwsd-shadow-sm);\n}\n.dwsd-stateBox {\n	display: flex; align-items: center; gap: 12px; flex-wrap: wrap;\n	padding: 32px 24px; border-radius: var(--dwsd-radius-lg);\n	background: var(--dwsd-surface); border: 1px dashed var(--dwsd-border);\n}\n.dwsd-status { margin: 0; font-size: 13px; color: var(--dwsd-text-3); }\n\n/* ============================== 插件详情页入口卡片 ============================== */\n.dwsd-entryCardWrap { padding: 4px 0 12px; }\n.dwsd-entryCard {\n	max-width: 680px; display: flex; flex-direction: column; gap: 18px;\n	padding: 22px; border-radius: 14px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-card);\n}\n.dwsd-entryHead { display: flex; align-items: flex-start; gap: 14px; min-width: 0; }\n.dwsd-entryMark {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 54px; height: 54px; border-radius: 14px;\n	background: var(--dwsd-brand-softer); border: 1px solid var(--dwsd-brand-line);\n}\n.dwsd-entryText { min-width: 0; display: flex; flex-direction: column; gap: 6px; }\n.dwsd-entryTitle { margin: 0; font-size: 16px; font-weight: 650; color: var(--dwsd-text); }\n.dwsd-entryDesc { margin: 0; font-size: 13px; line-height: 1.6; color: var(--dwsd-text-2); }\n.dwsd-entryActions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n.dwsd-entryHintBox {\n	display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 9px;\n	background: var(--dwsd-surface-2); color: var(--dwsd-text-3); font-size: 12px; line-height: 1.55;\n}\n.dwsd-entryHintBox svg { flex: none; margin-top: 2px; color: var(--dwsd-brand); }\n.dwsd-inlineFallback .dwsd-shell { height: auto; min-height: 640px; }\n\n/* ============================== 响应式 ============================== */\n@media (max-width: 1100px) {\n	.dwsd-workarea { padding: 18px 20px 36px; }\n	.dwsd-viewHead { top: -18px; }\n}\n@media (max-width: 900px) {\n	.dwsd-shell { display: flex; flex-direction: column; height: auto; min-height: 100%; }\n	.dwsd-sidenav {\n		position: sticky; top: 0; z-index: 20; flex: none; gap: 10px;\n		padding: 12px 14px 10px; border-right: 0; border-bottom: 1px solid var(--dwsd-border);\n		background: var(--dwsd-surface); overflow-x: auto; overflow-y: hidden;\n	}\n	.dwsd-brand { display: none; }\n	.dwsd-nav { flex-direction: row; align-items: center; gap: 8px; }\n	.dwsd-navGroup { flex-direction: row; align-items: center; gap: 4px; }\n	.dwsd-navGroup + .dwsd-navGroup { padding-left: 8px; border-left: 1px solid var(--dwsd-border); }\n	.dwsd-navGroupLabel, .dwsd-sideFoot { display: none; }\n	.dwsd-navItem { width: auto; white-space: nowrap; padding: 7px 11px; font-size: 12.5px; }\n	.dwsd-workarea { overflow: visible; padding: 16px 14px 36px; }\n	.dwsd-viewHead { position: static; margin: 0 0 14px; padding: 0 0 12px; }\n	.dwsd-viewTitle { font-size: 18px; }\n	.dwsd-panel { padding: 16px; }\n	.dwsd-advancedSummary { padding: 16px; }\n	.dwsd-advancedBody { padding: 0 16px 16px; }\n	.dwsd-bottomDock { bottom: 8px; }\n}\n@media (prefers-reduced-motion: reduce) {\n	.dwsd-root *, .dwsd-root *::before, .dwsd-root *::after { transition: none !important; }\n}\n\n.dwsd-obs { display: flex; flex-direction: column; gap: 14px; min-width: 0; padding-bottom: 20px; }\n.dwsd-spin { display: inline-flex; animation: dwsd-spin 1s linear infinite; }\n@keyframes dwsd-spin { to { transform: rotate(360deg); } }\n\n/* 筛选工具条 */\n.dwsd-obs-toolbarCard {\n	display: flex; flex-direction: column; gap: 0;\n	padding: 12px 14px; border-radius: var(--dwsd-radius);\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-sm);\n}\n.dwsd-obs-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px 14px; flex-wrap: wrap; }\n.dwsd-obs-toolbarLeft, .dwsd-obs-toolbarRight { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }\n.dwsd-obs-toolbarRight { margin-left: auto; }\n.dwsd-obs-filter { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }\n.dwsd-obs-filterLabel { color: var(--dwsd-text-3); font-size: 12px; white-space: nowrap; }\n.dwsd-obs-input {\n	height: 32px; padding: 0 10px; min-width: 0;\n	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;\n	background: var(--dwsd-input-bg); color: var(--dwsd-text);\n	font: inherit; font-size: 12.5px; line-height: 1.4;\n	transition: border-color 140ms ease, box-shadow 140ms ease;\n}\n.dwsd-obs-input:hover:not(:disabled) { border-color: var(--dwsd-brand-line); }\n.dwsd-obs-input:focus, .dwsd-obs-input:focus-visible { outline: none; border-color: var(--dwsd-brand); box-shadow: var(--dwsd-brand-ring); }\n.dwsd-obs-input::placeholder { color: var(--dwsd-text-3); opacity: 0.8; }\nselect.dwsd-obs-input { cursor: pointer; max-width: 210px; }\n.dwsd-obs-check {\n	display: inline-flex; align-items: center; gap: 6px; cursor: pointer; user-select: none;\n	height: 32px; padding: 0 10px; border-radius: 8px;\n	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border);\n	color: var(--dwsd-text-2); font-size: 12.5px; white-space: nowrap;\n}\n.dwsd-obs-check:hover { border-color: var(--dwsd-brand-line); }\n.dwsd-obs-check input { accent-color: var(--dwsd-btn-bg); margin: 0; width: 13px; height: 13px; }\n\n.dwsd-obs-btn {\n	appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;\n	height: 32px; padding: 0 11px; border-radius: 8px;\n	border: 1px solid var(--dwsd-border); background: var(--dwsd-surface);\n	color: var(--dwsd-text-2); font: inherit; font-size: 12.5px; font-weight: 500; line-height: 1;\n	text-decoration: none; white-space: nowrap; cursor: pointer;\n	transition: background-color 130ms ease, color 130ms ease, border-color 130ms ease;\n}\n.dwsd-obs-btn:hover:not(:disabled) { background: var(--dwsd-hover); color: var(--dwsd-text); border-color: var(--dwsd-border-strong); }\n.dwsd-obs-btn:disabled { opacity: 0.45; cursor: not-allowed; }\n.dwsd-obs-btnPrimary {\n	background: var(--dwsd-btn-bg) !important; border-color: transparent !important; color: var(--dwsd-btn-ink) !important;\n}\n.dwsd-obs-btnPrimary:hover:not(:disabled) { background: var(--dwsd-btn-hover) !important; }\n.dwsd-obs-link {\n	appearance: none; border: 0; background: transparent; padding: 0; cursor: pointer;\n	color: var(--dwsd-brand); font: inherit; font-size: 12.5px; font-weight: 500; white-space: nowrap;\n}\n.dwsd-obs-link:hover { text-decoration: underline; }\n\n.dwsd-filterChips {\n	display: flex; align-items: center; gap: 8px; flex-wrap: wrap;\n	margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-filterChip {\n	display: inline-flex; align-items: center; gap: 4px;\n	padding: 3px 5px 3px 10px; border-radius: 999px;\n	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);\n	font-size: 12px; font-weight: 500; line-height: 1.5;\n}\n.dwsd-filterChipX {\n	display: inline-flex; align-items: center; justify-content: center;\n	width: 20px; height: 20px; border: 0; border-radius: 50%;\n	background: transparent; color: inherit; cursor: pointer; padding: 0;\n}\n.dwsd-filterChipX:hover { background: color-mix(in srgb, var(--dwsd-brand) 18%, transparent); }\n\n/* 布局与面板卡 */\n.dwsd-obs-view { display: flex; flex-direction: column; gap: 14px; min-width: 0; }\n.dwsd-obs-content { display: flex; flex-direction: column; gap: 16px; min-width: 0; }\n.dwsd-obs-panelCard {\n	display: flex; flex-direction: column; gap: 12px; min-width: 0;\n	padding: 16px 18px; border-radius: var(--dwsd-radius-lg);\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-card);\n}\n.dwsd-obs-panelHead { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; }\n.dwsd-obs-sectionTitle { margin: 0; color: var(--dwsd-text); font-size: 14px; font-weight: 620; line-height: 1.4; }\n.dwsd-obs-caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n\n/* 指标卡 */\n.dwsd-obs-heroGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }\n.dwsd-obs-card {\n	display: flex; flex-direction: column; gap: 8px; min-width: 0;\n	border-radius: var(--dwsd-radius-lg); background: var(--dwsd-surface);\n	border: 1px solid var(--dwsd-border); padding: 16px 18px;\n}\n.dwsd-obs-cardHero {\n	position: relative; overflow: hidden;\n	box-shadow: var(--dwsd-shadow-card);\n	background:\n		radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--dwsd-brand) 7%, transparent), transparent 60%),\n		var(--dwsd-surface);\n	transition: border-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;\n}\n.dwsd-obs-cardHero:hover { border-color: var(--dwsd-brand-line); box-shadow: var(--dwsd-shadow-pop); transform: translateY(-1px); }\n.dwsd-obs-cardTop { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n.dwsd-obs-cardLabel { color: var(--dwsd-text-3); font-size: 12.5px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dwsd-obs-cardIcon {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 26px; height: 26px; border-radius: 8px;\n	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);\n}\n.dwsd-obs-cardValue { color: var(--dwsd-text); font-size: 30px; font-weight: 680; line-height: 1.15; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }\n.dwsd-obs-cardSub { color: var(--dwsd-text-3); font-size: 12px; line-height: 1.4; font-variant-numeric: tabular-nums; }\n.dwsd-obs-qualityGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }\n.dwsd-obs-cardQuality {\n	padding: 12px 14px; border-radius: 10px; gap: 8px;\n	background: var(--dwsd-surface-2); border-color: var(--dwsd-border-subtle);\n}\n.dwsd-obs-qualityValue { color: var(--dwsd-text); font-size: 21px; font-weight: 650; line-height: 1.2; font-variant-numeric: tabular-nums; }\n.dwsd-meter { display: block; width: 100%; height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--dwsd-text) 8%, transparent); overflow: hidden; }\n.dwsd-meterFill { display: block; height: 100%; border-radius: inherit; transition: width 300ms ease; }\n.dwsd-meter-brand { background: var(--dwsd-brand); }\n.dwsd-meter-ok { background: var(--dwsd-ok); }\n.dwsd-meter-warn { background: var(--dwsd-warn); }\n\n/* 表格 */\n.dwsd-obs-tableWrap { overflow-x: auto; border: 1px solid var(--dwsd-border-subtle); border-radius: 10px; }\n.dwsd-obs-table.dwsd-errTable { min-width: 0; width: 100%; table-layout: fixed; }\n.dwsd-errTable th.dwsd-errCountCol { width: 52px; }\n.dwsd-errTable td.dwsd-obs-targetCell { overflow: hidden; text-overflow: ellipsis; }\n.dwsd-errTable td.dwsd-obs-queryCell { max-width: 0; width: auto; }\n.dwsd-bottomDock .dwsd-testPreview { max-height: 96px; }\n.dwsd-bottomDock .dwsd-testCard { box-shadow: var(--dwsd-shadow-dock); }\n.dwsd-obs-table { border-collapse: collapse; width: 100%; min-width: 600px; font-size: 12.5px; line-height: 1.5; }\n.dwsd-obs-table th {\n	background: var(--dwsd-surface-2); color: var(--dwsd-text-3);\n	font-size: 12px; font-weight: 550; text-align: left;\n	padding: 9px 12px; border-bottom: 1px solid var(--dwsd-border-subtle); white-space: nowrap;\n}\n.dwsd-obs-table td { padding: 10px 12px; color: var(--dwsd-text); border-bottom: 1px solid var(--dwsd-border-subtle); vertical-align: middle; }\n.dwsd-obs-table tbody tr:last-child td { border-bottom: 0; }\n.dwsd-obs-num { text-align: right; font-variant-numeric: tabular-nums; }\n.dwsd-obs-table th.dwsd-obs-num { text-align: right; }\n.dwsd-obs-clickable { cursor: pointer; transition: background-color 120ms ease; }\n.dwsd-obs-clickable:hover td { background: var(--dwsd-hover); }\n.dwsd-obs-openRow td { background: var(--dwsd-brand-softer); }\n.dwsd-obs-clickable:focus-visible { outline: 2px solid var(--dwsd-brand); outline-offset: -2px; }\n.dwsd-obs-targetCell { font-family: var(--dwsd-mono); font-size: 12px; white-space: nowrap; color: var(--dwsd-text); }\n.dwsd-obs-timeCell { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--dwsd-text-3); font-size: 12px; }\n.dwsd-obs-queryCell { max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dwsd-obs-chevronCell { width: 30px; padding-right: 0 !important; color: var(--dwsd-text-3); }\n.dwsd-chevronClosed, .dwsd-chevronOpen { display: inline-flex; transition: transform 150ms ease; }\n.dwsd-chevronOpen { transform: rotate(90deg); color: var(--dwsd-brand); }\n.dwsd-obs-okText { color: var(--dwsd-ok-ink) !important; font-weight: 550; }\n.dwsd-obs-warnText { color: var(--dwsd-warn-ink) !important; font-weight: 550; }\n.dwsd-obs-errText { color: var(--dwsd-danger) !important; font-weight: 550; }\n\n.dwsd-obs-twoCol { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 14px; align-items: start; }\n.dwsd-obs-miniEmpty {\n	display: flex; align-items: center; gap: 12px; padding: 14px;\n	border-radius: 10px; background: var(--dwsd-ok-soft);\n}\n.dwsd-obs-miniEmptyIcon {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 34px; height: 34px; border-radius: 50%; background: var(--dwsd-surface);\n}\n.dwsd-obs-emptyTitle { margin: 0 0 3px; color: var(--dwsd-text); font-size: 13px; font-weight: 600; line-height: 1.4; }\n\n.dwsd-hostList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 11px; }\n.dwsd-hostItem { display: flex; flex-direction: column; gap: 5px; min-width: 0; }\n.dwsd-hostRow { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 12.5px; }\n.dwsd-hostRank { width: 18px; flex: none; font-size: 11px; color: var(--dwsd-text-3); font-variant-numeric: tabular-nums; }\n.dwsd-hostName { flex: 1; min-width: 0; font-family: var(--dwsd-mono); font-size: 12px; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.dwsd-hostCount { font-variant-numeric: tabular-nums; font-size: 12px; color: var(--dwsd-text-2); }\n.dwsd-hostShare { width: 42px; flex: none; text-align: right; font-variant-numeric: tabular-nums; font-size: 11.5px; color: var(--dwsd-text-3); }\n.dwsd-hostMeter { height: 4px; margin-left: 26px; width: calc(100% - 26px); }\n\n/* 状态胶囊 */\n.dwsd-obs-status {\n	display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;\n	padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 550; line-height: 1.5;\n}\n.dwsd-pillOk { background: var(--dwsd-ok-soft); color: var(--dwsd-ok-ink); }\n.dwsd-pillBad, .dwsd-obs-statusFail { background: var(--dwsd-danger-soft); color: var(--dwsd-danger); }\n.dwsd-obs-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: currentColor; }\n\n/* 记录筛选与详情 */\n.dwsd-obs-recordsBar {\n	display: flex; align-items: center; gap: 10px; flex-wrap: wrap;\n	padding: 11px 14px; border-radius: var(--dwsd-radius);\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n}\n.dwsd-statusSeg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 9px; background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle); }\n.dwsd-statusBtn {\n	appearance: none; border: 0; background: transparent; cursor: pointer;\n	padding: 4px 12px; border-radius: 6px; color: var(--dwsd-text-2);\n	font: inherit; font-size: 12px; font-weight: 500; line-height: 1.4; white-space: nowrap;\n	transition: background-color 130ms ease, color 130ms ease;\n}\n.dwsd-statusBtn:hover { color: var(--dwsd-text); }\n.dwsd-statusBtnOn, .dwsd-statusBtnOn:hover { background: var(--dwsd-surface); color: var(--dwsd-brand); font-weight: 600; box-shadow: var(--dwsd-shadow-sm); }\n.dwsd-obs-searchWrap { position: relative; display: flex; align-items: center; flex: 1; min-width: 200px; max-width: 420px; }\n.dwsd-obs-searchIcon { position: absolute; left: 10px; display: inline-flex; color: var(--dwsd-text-3); pointer-events: none; }\n.dwsd-obs-searchInput { width: 100%; padding-left: 31px; padding-right: 28px; }\n.dwsd-obs-searchInput::-webkit-search-cancel-button { display: none; }\n.dwsd-obs-searchClear {\n	position: absolute; right: 5px; display: inline-flex; align-items: center; justify-content: center;\n	width: 22px; height: 22px; border: 0; border-radius: 6px;\n	background: transparent; color: var(--dwsd-text-3); cursor: pointer; padding: 0;\n}\n.dwsd-obs-searchClear:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }\n\n.dwsd-obs-recordsWrap { border-color: var(--dwsd-border); background: var(--dwsd-surface); border-radius: var(--dwsd-radius-lg); }\n.dwsd-obs-detailRow td { height: auto; padding: 0; background: color-mix(in srgb, var(--dwsd-brand) 3%, var(--dwsd-surface-2)); border-bottom: 1px solid var(--dwsd-border); }\n.dwsd-obs-detail { display: flex; flex-direction: column; gap: 13px; padding: 16px 20px; font-size: 12.5px; line-height: 1.55; }\n.dwsd-detailHeadRow { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }\n.dwsd-obs-detailQuery { margin: 0; color: var(--dwsd-text); font-size: 13px; font-weight: 500; word-break: break-word; flex: 1; min-width: 200px; }\n.dwsd-obs-detailQuery strong { color: var(--dwsd-text-3); font-weight: 500; margin-right: 6px; }\n.dwsd-obs-detailActions { display: flex; gap: 8px; justify-content: flex-end; flex: none; }\n.dwsd-obs-errorBox {\n	padding: 9px 12px; border-radius: 8px;\n	background: var(--dwsd-danger-soft); border-left: 3px solid var(--dwsd-danger);\n}\n.dwsd-obs-detailError { margin: 0; color: var(--dwsd-danger); word-break: break-word; font-size: 12.5px; }\n.dwsd-detailChips { display: flex; flex-wrap: wrap; gap: 7px; }\n.dwsd-detailChip {\n	display: inline-flex; align-items: center; gap: 6px;\n	padding: 3px 9px; border-radius: 7px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);\n	color: var(--dwsd-text-2); font-size: 11.5px; font-variant-numeric: tabular-nums;\n}\n.dwsd-detailChip em { font-style: normal; color: var(--dwsd-text-3); }\n.dwsd-detailChip code { font-family: var(--dwsd-mono); font-size: 11px; }\n.dwsd-detailChipWarn { background: var(--dwsd-warn-soft); border-color: transparent; color: var(--dwsd-warn-ink); }\n.dwsd-detailBlock { display: flex; flex-direction: column; gap: 7px; min-width: 0; }\n.dwsd-obs-detailTitle { margin: 0; color: var(--dwsd-text-2); font-size: 12.5px; font-weight: 600; }\n.dwsd-obs-answer {\n	margin: 0; padding: 11px 14px; border-radius: 9px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);\n	color: var(--dwsd-text); font: inherit; font-size: 12.5px; line-height: 1.7;\n	white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow-y: auto;\n}\n.dwsd-obs-sourceList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n.dwsd-obs-sourceItem {\n	display: flex; flex-direction: column; gap: 6px; min-width: 0;\n	padding: 10px 12px; border-radius: 9px;\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-obs-sourceHead { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }\n.dwsd-sourceDot {\n	display: inline-flex; align-items: center; justify-content: center; flex: none;\n	width: 20px; height: 20px; border-radius: 6px;\n	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);\n	font-size: 10px; font-weight: 700;\n}\n.dwsd-obs-sourceTitle { color: var(--dwsd-brand); font-size: 12.5px; font-weight: 550; line-height: 1.5; word-break: break-word; text-decoration: none; }\n.dwsd-obs-sourceTitle:hover { text-decoration: underline; }\n.dwsd-obs-sourceHost { color: var(--dwsd-text-3); font-family: var(--dwsd-mono); font-size: 11.5px; word-break: break-all; }\n.dwsd-obs-marks { display: inline-flex; gap: 4px; flex-wrap: wrap; }\n.dwsd-obs-mark { background: var(--dwsd-surface-2); color: var(--dwsd-text-2); border-radius: 999px; padding: 0 7px; font-size: 11px; line-height: 18px; white-space: nowrap; }\n.dwsd-obs-sourceHash { margin-left: auto; color: var(--dwsd-text-3); font-family: var(--dwsd-mono); font-size: 11px; }\n.dwsd-obs-sourceText { margin: 0; color: var(--dwsd-text-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; max-height: 96px; overflow: hidden; }\n.dwsd-obs-hint { margin: 0; color: var(--dwsd-text-3); font-size: 12px; line-height: 1.6; }\n\n/* 分页 */\n.dwsd-obs-pager { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; padding: 4px 2px; font-size: 12px; line-height: 1.5; }\n.dwsd-obs-totalText { margin-right: auto; color: var(--dwsd-text-3); font-size: 12px; font-variant-numeric: tabular-nums; }\n.dwsd-obs-pageNav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }\n.dwsd-obs-pageBtn, .dwsd-obs-pageArrow {\n	appearance: none; display: inline-flex; align-items: center; justify-content: center;\n	min-width: 30px; height: 30px; padding: 0 7px;\n	border: 1px solid var(--dwsd-border); border-radius: 7px;\n	background: var(--dwsd-surface); color: var(--dwsd-text-2);\n	font: inherit; font-size: 12px; line-height: 1.5; font-variant-numeric: tabular-nums; cursor: pointer;\n}\n.dwsd-obs-pageBtn:hover:not(:disabled), .dwsd-obs-pageArrow:hover:not(:disabled) { border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); }\n.dwsd-obs-pageBtnOn, .dwsd-obs-pageBtnOn:hover:not(:disabled) { border-color: var(--dwsd-brand); background: var(--dwsd-brand-soft); color: var(--dwsd-brand); font-weight: 600; }\n.dwsd-obs-pageBtn:disabled, .dwsd-obs-pageArrow:disabled { opacity: 0.4; cursor: not-allowed; }\n.dwsd-obs-pageGap { min-width: 18px; text-align: center; color: var(--dwsd-text-3); }\n.dwsd-obs-pageSize { width: 104px; }\n.dwsd-obs-pageJump { display: inline-flex; align-items: center; gap: 5px; color: var(--dwsd-text-3); white-space: nowrap; }\n.dwsd-obs-pageJumpInput { width: 58px; }\n\n/* 空状态 / 骨架 / 横幅 / toast */\n.dwsd-obs-empty {\n	display: flex; flex-direction: column; align-items: center; gap: 6px;\n	padding: 38px 20px; text-align: center;\n	border: 1px dashed var(--dwsd-border-strong); border-radius: var(--dwsd-radius-lg);\n	background: var(--dwsd-surface);\n}\n.dwsd-obs-emptyIcon {\n	display: inline-flex; align-items: center; justify-content: center;\n	width: 46px; height: 46px; border-radius: 13px;\n	background: var(--dwsd-brand-soft); color: var(--dwsd-brand); margin-bottom: 4px;\n}\n.dwsd-obs-empty .dwsd-obs-emptyTitle { font-size: 14px; margin-top: 2px; }\n.dwsd-obs-empty .dwsd-obs-btn { margin-top: 8px; }\n.dwsd-obs-skeletonRows { display: flex; flex-direction: column; gap: 8px; }\n.dwsd-obs-skeleton { display: block; border-radius: 7px; background: var(--dwsd-surface-3); animation: dwsd-obs-pulse 1.2s ease-in-out infinite; }\n.dwsd-obs-skeletonLabel { width: 55%; height: 12px; }\n.dwsd-obs-skeletonValue { width: 75%; height: 28px; }\n.dwsd-obs-skeletonRow { width: 100%; height: 42px; }\n@keyframes dwsd-obs-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.95; } }\n.dwsd-obs-banner {\n	display: flex; align-items: center; gap: 10px; justify-content: space-between;\n	border: 1px solid var(--dwsd-danger-line); background: var(--dwsd-danger-soft);\n	border-radius: 10px; padding: 10px 14px;\n}\n.dwsd-obs-bannerText { color: var(--dwsd-danger); font-size: 12.5px; line-height: 1.5; min-width: 0; word-break: break-word; }\n.dwsd-obs-toast {\n	position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);\n	background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground);\n	border-radius: 9px; padding: 8px 16px; font-size: 12.5px; line-height: 1.5; z-index: 60; pointer-events: none;\n	box-shadow: var(--dwsd-shadow-pop);\n}\n\n/* 时间范围下拉（预设 + 月历） */\n.dwsd-obs-range { position: relative; }\n.dwsd-obs-rangeTrigger {\n	appearance: none; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px;\n	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;\n	background: var(--dwsd-input-bg); color: var(--dwsd-text);\n	font: inherit; font-size: 12.5px; line-height: 1.5; cursor: pointer; white-space: nowrap;\n}\n.dwsd-obs-rangeTrigger:hover { border-color: var(--dwsd-brand-line); }\n.dwsd-obs-rangeCaret { display: inline-flex; color: var(--dwsd-text-3); font-size: 10px; }\n.dwsd-obs-cal {\n	position: absolute; top: calc(100% + 6px); left: 0; z-index: 50; width: 284px;\n	padding: 12px; border: 1px solid var(--dwsd-border); border-radius: 12px;\n	background: var(--dwsd-surface); box-shadow: var(--dwsd-shadow-pop);\n	display: flex; flex-direction: column; gap: 10px;\n}\n.dwsd-obs-calPresets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }\n.dwsd-obs-calPreset {\n	appearance: none; border: 1px solid var(--dwsd-border); border-radius: 7px; background: var(--dwsd-surface);\n	color: var(--dwsd-text-2); font: inherit; font-size: 12px; line-height: 1.5; padding: 5px 4px; cursor: pointer; white-space: nowrap;\n}\n.dwsd-obs-calPreset:hover { color: var(--dwsd-text); border-color: var(--dwsd-brand-line); }\n.dwsd-obs-calPreset.dwsd-obs-calPresetOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 600; }\n.dwsd-obs-calHead { display: flex; align-items: center; justify-content: space-between; gap: 4px; }\n.dwsd-obs-calTitle { color: var(--dwsd-text); font-size: 12.5px; font-weight: 600; }\n.dwsd-obs-calNav {\n	appearance: none; border: 0; border-radius: 6px; background: transparent; color: var(--dwsd-text-2);\n	cursor: pointer; font: inherit; font-size: 16px; line-height: 1; width: 26px; height: 26px;\n	display: inline-flex; align-items: center; justify-content: center; padding: 0;\n}\n.dwsd-obs-calNav:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }\n.dwsd-obs-calWeek, .dwsd-obs-calGrid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }\n.dwsd-obs-calWeek { color: var(--dwsd-text-3); font-size: 11px; text-align: center; }\n.dwsd-obs-calDay {\n	appearance: none; border: 1px solid transparent; border-radius: 7px; background: transparent;\n	color: var(--dwsd-text); cursor: pointer; font: inherit; font-size: 12px; height: 30px; padding: 0; font-variant-numeric: tabular-nums;\n}\n.dwsd-obs-calDay:hover { background: var(--dwsd-hover); }\n.dwsd-obs-calDayOut { color: var(--dwsd-text-3); opacity: 0.55; }\n.dwsd-obs-calDayInRange, .dwsd-obs-calDayInRange:hover { background: var(--dwsd-brand-soft); border-radius: 0; }\n.dwsd-obs-calDayOn, .dwsd-obs-calDayOn:hover { background: var(--dwsd-btn-bg); color: #ffffff; font-weight: 600; }\n.dwsd-obs-calFoot { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--dwsd-border-subtle); padding-top: 8px; }\n.dwsd-obs-calActions { display: flex; align-items: center; gap: 10px; white-space: nowrap; }\n.dwsd-obs-calHint { color: var(--dwsd-text-3); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n/* 趋势图 */\n.dwsd-obs-chart { position: relative; min-width: 0; }\n.dwsd-obs-chart svg { display: block; width: 100%; height: 184px; overflow: visible; }\n.dwsd-obs-chartGrid { stroke: var(--dwsd-border-subtle); stroke-width: 1; }\n.dwsd-obs-chartAxis { stroke: var(--dwsd-border); stroke-width: 1; }\n.dwsd-obs-chartSuccess { fill: none; stroke: var(--dwsd-brand); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }\n.dwsd-obs-chartP95 { fill: none; stroke: var(--dwsd-warn-ink); stroke-width: 1.8; stroke-dasharray: 5 4; stroke-linecap: round; opacity: 0.85; }\n.dwsd-obs-chartDot { fill: var(--dwsd-brand); stroke: var(--dwsd-surface); stroke-width: 1.5; }\n.dwsd-obs-chartErrors { fill: var(--dwsd-danger); opacity: 0.22; }\n.dwsd-obs-chartHit { fill: transparent; }\n.dwsd-obs-chartHit:hover { fill: var(--dwsd-brand-softer); }\n.dwsd-obs-chartTicks { display: flex; justify-content: space-between; color: var(--dwsd-text-3); font-size: 11px; padding: 4px 28px 0; font-variant-numeric: tabular-nums; }\n.dwsd-obs-chartTip {\n	position: absolute; top: 8px; left: 50%; transform: translateX(-50%);\n	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);\n	box-shadow: var(--dwsd-shadow-pop);\n	border-radius: 8px; padding: 7px 11px; display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;\n	font-size: 12px; color: var(--dwsd-text); pointer-events: none; white-space: nowrap; font-variant-numeric: tabular-nums; z-index: 3;\n}\n.dwsd-obs-chartEmpty { display: flex; flex-direction: column; gap: 4px; align-items: center; }\n.dwsd-obs-chartEmpty svg { height: 120px; }\n.dwsd-obs-legend { display: inline-flex; gap: 14px; color: var(--dwsd-text-2); font-size: 12px; flex-wrap: wrap; }\n.dwsd-obs-legendItem { display: inline-flex; align-items: center; gap: 5px; }\n.dwsd-obs-legendLine { width: 16px; height: 2px; display: inline-block; background: var(--dwsd-brand); border-radius: 2px; }\n.dwsd-obs-legendP95 { height: 0; background: transparent; border-top: 2px dashed var(--dwsd-warn-ink); }\n.dwsd-obs-legendBar { width: 8px; height: 8px; display: inline-block; border-radius: 2px; background: var(--dwsd-danger); opacity: 0.45; }\n\n/* 数据管理 */\n.dwsd-obs-dataView { display: flex; flex-direction: column; gap: 14px; min-width: 0; }\n.dwsd-storageGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }\n.dwsd-statTile {\n	display: flex; flex-direction: column; gap: 6px; min-width: 0;\n	padding: 13px 15px; border-radius: 10px;\n	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);\n}\n.dwsd-statLabel { font-size: 12px; color: var(--dwsd-text-3); }\n.dwsd-statValue { font-size: 21px; font-weight: 650; color: var(--dwsd-text); font-variant-numeric: tabular-nums; line-height: 1.25; }\n.dwsd-statTime { font-size: 12px; font-family: var(--dwsd-mono); font-weight: 500; line-height: 1.5; word-break: break-word; }\n.dwsd-dataFormRow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 4px; }\n.dwsd-importProgress { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }\n.dwsd-dataResultBox {\n	margin: 0; padding: 10px 12px; border-radius: 9px;\n	background: var(--dwsd-ok-soft); color: var(--dwsd-text);\n	font-size: 12.5px; line-height: 1.65; word-break: break-word;\n}\n.dwsd-dangerCard { border-color: var(--dwsd-danger-line); }\n.dwsd-dangerTitle { color: var(--dwsd-danger) !important; }\n.dwsd-dangerInput { width: 210px; }\n.dwsd-btnDanger { color: var(--dwsd-danger); border-color: var(--dwsd-danger-line); background: var(--dwsd-danger-soft); }\n.dwsd-btnDanger:hover:not(:disabled) { background: var(--dwsd-danger) !important; border-color: var(--dwsd-danger) !important; color: #ffffff !important; }\n\n@media (max-width: 760px) {\n	.dwsd-obs-colSummary { display: none; }\n	.dwsd-obs-toolbarRight { margin-left: 0; width: 100%; }\n	.dwsd-obs-queryCell { max-width: 170px; }\n	.dwsd-obs-detail { padding: 14px; }\n	.dwsd-obs-cal { width: 268px; }\n}\n@media (prefers-reduced-motion: reduce) {\n	.dwsd-obs-skeleton, .dwsd-spin { animation: none !important; }\n}\n";
		/** Idempotently install the client stylesheet into the document head. */
		function injectStyles() {
			if (typeof document === "undefined") return;
			const tagId = "dsh-web-search-diy/client.css";
			if (document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") !== null) return;
			const tag = document.createElement("style");
			tag.dataset.plugin = ID;
			tag.dataset.pluginCss = tagId;
			tag.textContent = CARD_CSS;
			document.head.appendChild(tag);
		}
		/**
		* Every dictionary the locale service can select, keyed by the DSH language
		* ids. Registration hands the whole map to `ctx.locale.register`, so a
		* language added here becomes available to the card without touching the page.
		*/
		const ALL_LOCALES = {
			zh: {
				description: "多协议网页搜索：协议内置（Chat Completions / Responses / Anthropic Messages）与纯工具搜索，按厂商选择。",
				loading: "正在读取配置…",
				loadFailed: "读取配置失败；请确认插件服务可用后重试。",
				unsaved: "未保存",
				save: "保存",
				saving: "保存中…",
				discard: "放弃修改",
				shape: "搜索方式",
				shapeInProtocol: "协议内置搜索",
				shapeStandalone: "纯工具搜索",
				protocol: "协议",
				vendor: "厂商",
				advanced: "高级选项",
				fieldPlaceholder: "留空使用默认值",
				unsupported: "不支持",
				full: "完整",
				degraded: "降级",
				custom: "自定义",
				unsupportedVendors: "本版未接入的组合（不代表该厂商整体不可用）",
				customNotice: "自定义接入需自行确认网关行为；保存后可直接测试。",
				fillFromTemplate: "从模板填充（仅供参考）",
				templateFillHint: "选择模板只把该厂商的默认值填入下面的配置项；模板本身不会保存，选完下拉会清空。",
				templatePlaceholder: "选择模板…",
				templateUsed: "刚才用了：{name}",
				templateOverwrite: "选择「{name}」会用它覆盖当前配置（包括已保存的值）",
				templateApply: "应用模板",
				templateCancel: "取消",
				resetToSaved: "重置为已保存配置",
				test: "测试连接",
				testing: "测试中…",
				testOk: "连接成功",
				testFailed: "测试失败",
				testSources: "个来源",
				testDegraded: "降级组合",
				testNoSourcesByDesign: "该组合不返回来源",
				testNoSourcesPartial: "未返回来源：可能搜索未执行，或本次没有可引用页面",
				testNoSourcesFull: "未返回来源，请检查搜索工具名与端点",
				modelLockedHint: "该组合只支持此模型，不可修改。",
				apiKey: "API 密钥",
				apiKeyHint: "经凭据服务只写存储（~/.dsh/.credentials.yaml），不写入配置文件。留空表示保持当前密钥。",
				apiKeySet: "已配置密钥",
				apiKeyUnset: "未配置密钥",
				apiKeyByReference: "取决于凭据引用",
				invalidPositive: "请填正整数；留空使用默认值。",
				invalidRange: "请填 1-{max} 的整数；留空使用默认值。",
				invalidRefName: "请填合法的凭据引用名（字母或下划线开头，仅字母、数字、下划线）。",
				invalidJson: "请填 JSON 对象；留空不发送。",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "纯工具搜索",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "智谱",
				vendorQwen: "千问",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "自定义",
				opt_thinking_default: "default（跟随模型）",
				opt_thinking_disabled: "disabled（关闭思考，更快更省）",
				opt_effort_empty: "不传（跟随模型）",
				opt_effort_low: "low（低）",
				opt_effort_medium: "medium（中）",
				opt_effort_high: "high（高）",
				opt_effort_xhigh: "xhigh（超高）",
				opt_effort_max: "max（最高）",
				opt_searchEngine_search_std: "search_std（智谱自研 · 基础）",
				opt_searchEngine_search_pro: "search_pro（智谱自研 · 高级）",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou（搜狗）",
				opt_searchEngine_search_pro_quark: "search_pro_quark（夸克）",
				opt_searchRecencyFilter_noLimit: "不限",
				opt_searchRecencyFilter_oneDay: "一天内",
				opt_searchRecencyFilter_oneWeek: "一周内",
				opt_searchRecencyFilter_oneMonth: "一月内",
				opt_searchRecencyFilter_oneYear: "一年内",
				opt_contentSize_medium: "medium（摘要）",
				opt_contentSize_high: "high（详细）",
				opt_searchStrategy_turbo: "turbo（极速）",
				opt_searchStrategy_max: "max（深度）",
				opt_searchStrategy_agent: "agent（智能体）",
				opt_searchStrategy_agent_max: "agent_max（智能体 · 深度）",
				opt_freshness_empty: "不传",
				opt_freshness_noLimit: "不限",
				opt_freshness_oneDay: "一天内",
				opt_freshness_oneWeek: "一周内",
				opt_freshness_oneMonth: "一月内",
				opt_freshness_oneYear: "一年内",
				opt_searchContextSize_low: "low（少量）",
				opt_searchContextSize_medium: "medium（均衡）",
				opt_searchContextSize_high: "high（更多）",
				opt_externalWebAccess_empty: "跟随端点默认（开启）",
				opt_externalWebAccess_true: "true（实时联网）",
				opt_externalWebAccess_false: "false（仅缓存/索引）",
				opt_returnTokenBudget_empty: "不传",
				opt_returnTokenBudget_default: "default（默认预算）",
				opt_returnTokenBudget_unlimited: "unlimited（不设上限）",
				opt_responseInclusion_empty: "默认（full）",
				opt_responseInclusion_full: "full（完整返回）",
				opt_responseInclusion_excluded: "excluded（省略已消费块）",
				hint_baseURL: "接口地址前缀，可填官方或自建网关。留空使用该组合的官方默认端点；协议路径由插件拼接，不要重复写 /responses 之类的路径。",
				hint_apiKeyEnv: "凭据引用名，即凭据服务或环境变量里的键名。留空使用该组合的默认引用链（如 ZAI_CODING_CN_API_KEY → ZHIPU_API_KEY）。",
				hint_requestTimeoutMs: "单次搜索的本地超时。超时记为 WEB_PROVIDER_TIMEOUT，而不是等待工具层的统一取消；留空用 25000，配置页测试连接默认 60000。",
				hint_model: "模型名，必须属于该端点且支持内置搜索。留空用组合默认模型；模型不支持搜索时请求不会执行搜索。",
				hint_maxOutputTokens: "单次搜索回合的输出上限（推理 + 工具调用 + 回答）。只是上限、不预扣费；设得过小会截断回合，导致搜索轮次被砍。",
				hint_toolType: "tools[] 里声明的搜索工具名，决定端点是否执行搜索。默认值按厂商给出；可从下拉选择常用写法，也可手填网关自定义的名称。填错时响应里没有搜索块。",
				hint_includeSources: "向端点请求完整来源列表（include）。OpenAI 官方该字段是 include-only，关闭后只剩少量引用注解；不支持该参数的网关可关闭。",
				hint_reasoningEffort: "推理档位（reasoning.effort）。档位集合因模型而异，不支持时返回 400，插件会自动去掉该参数重试；留空不发送。",
				hint_searchContextSize: "搜索结果注入模型的上下文量：low 省 token、medium 均衡、high 更完整。通常影响时延与费用，不保证来源数量。",
				hint_allowedDomains: "只返回这些域名的结果，逗号分隔，不带 https:// 前缀。OpenAI 最多 100 个；与 blockedDomains 互斥（Anthropic 同时发会 400，插件优先 allowed）。",
				hint_blockedDomains: "屏蔽这些域名，逗号分隔，不带协议前缀。与 allowedDomains 互斥；各厂商支持程度不同，不支持时会被忽略。",
				hint_excludedDomains: "排除这些域名（OpenRouter）。部分引擎与 allowedDomains 互斥：Exa 可同时使用，其他引擎可能返回 400。",
				hint_userLocation: "两字母国家代码（如 US），用于地域偏置。部分端点支持，不支持时忽略；Anthropic 还支持城市/时区，这里只开放国家码。",
				hint_maxUses: "单次请求最多调用几次搜索工具。达到后端点返回错误结果而不是继续搜索，用于控制费用与时延。",
				hint_thinking: "default 跟随模型；disabled 关闭思考，更快更省。部分模型始终思考，传 disabled 会 400，插件会去掉该开关重试。",
				hint_effort: "Anthropic 的 output_config.effort 档位。不同模型支持的档位不同，被拒时插件自动去掉重试；留空不发送。",
				hint_searchEngine: "智谱搜索引擎，单价与能力不同：std 基础、pro 高级、sogou 与夸克各有配额和结果限制。",
				hint_searchEngineCustom: "搜索引擎取值由网关定义。这里只列常见写法：智谱 search_std / search_pro，OpenRouter auto / exa / perplexity，自建 searxng / google / bing 等；可直接输入其他值。智谱模板留空时按 search_std 发送（该接口必填），非智谱模板不使用此参数。",
				hint_count: "结果条数：智谱与 DeepSeek 为 1-50，Kimi 为 1-20（超出会被钳制）。seam 请求带 maxResults 时优先用请求值，配置值只在请求未指定时生效；它与「摘要条数」相互独立。",
				hint_searchRecencyFilter: "只返回该时间窗内发布的网页。窗口越窄召回越少，但对时效性问题更准。",
				hint_contentSize: "摘要长度：medium 短摘要省 token，high 提供更详细正文但费用更高。",
				hint_searchDomainFilter: "限定来源域名，逗号分隔，不带协议前缀。留空不限；部分引擎不支持该参数，会被忽略。",
				hint_requireSearch: "没有搜索结果时拒绝作答，保证回答来自实时检索。默认关闭；开启后可能因无结果直接失败，而不是用模型知识回答。",
				hint_searchPrompt: "结果融合提示词，控制如何把搜索内容整合进回答。留空使用官方默认。",
				hint_searchStrategy: "千问搜索策略：turbo 极速、max 深度、agent/agent_max 智能体。策略越深越慢、费用越高。",
				hint_forcedSearch: "强制本次请求执行搜索，即使模型判断不需要。用于必须联网的场景。",
				hint_freshness: "只返回该时间窗内的结果（千问）。留空不限制；与智谱时间范围字段语义相同。",
				hint_assignedSiteList: "限定站点列表，逗号分隔（千问）。留空不限；与智谱的域名限定作用类似。",
				hint_searchExtension: "千问的搜索扩展参数，原样透传。留空不发送；具体取值以千问文档为准。",
				hint_promptIntervene: "千问的提示词干预参数，原样透传。留空不发送；非必要不建议修改。",
				hint_engine: "OpenRouter 搜索引擎：auto 自动（有原生则用原生，否则 Exa）、native 模型自带、exa/firecrawl/parallel/perplexity 第三方。不同引擎计费与能力不同。",
				hint_mode: "引擎专属模式：Exa 为 instant/fast/auto/deep-lite/deep/deep-reasoning，Parallel 为 turbo/fast/basic/advanced。留空用引擎默认。",
				hint_maxCharacters: "单条结果的正文/摘要字符上限。与 searchContextSize 同时设置时本项优先；留空由引擎自适应。",
				hint_externalWebAccess: "是否抓取实时网页：留空跟随端点默认（开启），false 只用缓存/索引，适合需要可复现结果或合规限制的场景。",
				hint_returnTokenBudget: "单次搜索允许返回的内容预算：default 标准、unlimited 不设上限（更慢更贵）。仅 GPT-5+ 推理模型支持。",
				hint_searchContentTypes: "请求的结果类型，逗号分隔：text 文本、image 图片。含 image 时同时返回图片结果，需要配合图片结果数与说明。",
				hint_imageMaxResults: "图片结果数量。0 或不填表示不请求图片；仅在搜索内容类型含 image 时生效。",
				hint_imageCaption: "为图片结果请求简短说明。开启后便于筛选与展示，响应体略大。",
				hint_responseInclusion: "搜索结果块在响应中的呈现：full 完整返回、excluded 省略已被代码执行消费的块以节省输出 token。仅 web_search_20260318+ 支持。",
				hint_xSearch: "OpenRouter 与 xAI 的 X/Twitter 搜索参数，JSON 对象，如 {\"allowed_x_handles\":[\"OpenRouterAI\"]}。留空关闭。",
				hint_maxResults: "单次搜索返回的结果上限（OpenRouter 1-25，部分引擎 1-20）。与 maxTotalResults 配合控制成本与上下文。",
				hint_maxTotalResults: "一次请求内所有搜索累计的结果上限。达到后端点提示模型停止继续搜索。",
				hint_includeContent: "同时返回网页正文。会显著增加响应体与 token 消耗；只需要标题与摘要时保持关闭。智谱模板下开启会把 `content_size` 固定为 high，需要自定义摘要长度时关闭本开关。",
				hint_digestEntries: "拼给调用方的 content 摘要最多包含几条结果（1-20）。只影响摘要文本，不裁剪 sources；留空用默认 8。",
				hint_digestSnippetChars: "摘要里每条结果最多保留多少字符（1-2000），超出部分截断；留空用默认 200。",
				hint_timeoutSeconds: "请求超时秒数（Kimi 1-60）。超时后本次搜索失败；长查询可适当调高。",
				hint_oriQuestion: "附带本次触发搜索的用户原话（折叠空白、截断 128 字符），便于 DeepSeek 理解搜索意图。无会话或找不到提问时自动省略；仅 DeepSeek 模板发送。",
				hint_localization: "本地化 IP，用于地域排序。仅接受合法 IPv4/IPv6；留空或填非法值都不发送。",
				hint_path: "请求路径，相对 baseURL。自定义网关必填；内置 target 由协议固定，一般不改。",
				hint_queryField: "请求体里查询字段的名字。留空用模板默认（智谱 search_query、DeepSeek query、Kimi text_query）。",
				hint_countField: "请求体里条数字段的名字。留空用模板默认（智谱与 DeepSeek 为 count、Kimi 为 limit）。",
				hint_resultsPath: "响应里结果数组的点路径，如 data.items。留空用模板默认（智谱 search_result、DeepSeek results、Kimi search_results）。",
				hint_urlField: "结果项里 URL 字段的名字。留空用模板默认（智谱 link，其余 url）。",
				hint_titleField: "结果项里标题字段的名字。留空用模板默认（title）。",
				hint_snippetField: "结果项里摘要字段的名字。留空用模板默认（智谱 content，其余 snippet）。",
				hint_dateField: "结果项里日期字段的名字。留空表示不解析日期；仅当响应包含日期字段时填写。",
				hint_contentField: "结果项里长正文字段的名字。正文写入来源摘要（单条上限 2000 字符，与 snippet 相同则省略），snippet 为空时也作为 content 摘要兜底；留空回退到 summary 字段。",
				field_baseURL: "接口地址",
				field_apiKeyEnv: "凭据引用",
				field_requestTimeoutMs: "请求超时（毫秒）",
				field_model: "模型",
				field_maxOutputTokens: "输出上限",
				field_count: "结果条数",
				field_maxUses: "搜索次数上限",
				field_searchEngine: "搜索引擎",
				field_searchRecencyFilter: "时间范围",
				field_contentSize: "摘要长度",
				field_searchDomainFilter: "域名限定",
				field_requireSearch: "强制搜索",
				field_searchPrompt: "搜索提示词",
				field_reasoningEffort: "思考强度",
				field_thinking: "思考模式",
				field_effort: "思考档位",
				field_includeSources: "请求完整来源",
				field_includeContent: "返回正文",
				field_digestEntries: "摘要条数",
				field_digestSnippetChars: "摘要每条字符上限",
				field_timeoutSeconds: "超时秒数",
				field_oriQuestion: "原始问题",
				field_localization: "本地化 IP",
				field_path: "请求路径",
				field_template: "兼容模板",
				field_toolType: "搜索工具名",
				field_queryField: "查询字段名",
				field_countField: "条数字段名",
				field_resultsPath: "结果数组路径",
				field_urlField: "URL 字段名",
				field_titleField: "标题字段名",
				field_snippetField: "摘要字段名",
				field_dateField: "日期字段名",
				field_contentField: "正文字段名",
				field_searchContextSize: "搜索上下文大小",
				field_allowedDomains: "允许域名",
				field_blockedDomains: "屏蔽域名",
				field_excludedDomains: "排除域名",
				field_userLocation: "用户地区",
				field_engine: "搜索引擎",
				field_mode: "引擎模式",
				field_maxCharacters: "单结果最大字符数",
				field_externalWebAccess: "实时联网",
				field_returnTokenBudget: "返回 token 预算",
				field_searchContentTypes: "搜索内容类型",
				field_imageMaxResults: "图片结果数",
				field_imageCaption: "图片说明",
				field_responseInclusion: "响应包含模式",
				field_xSearch: "X 搜索参数（JSON）",
				field_maxResults: "单次结果数",
				field_maxTotalResults: "总结果数",
				field_searchStrategy: "搜索策略",
				field_forcedSearch: "强制搜索",
				field_freshness: "时间范围",
				field_assignedSiteList: "限定站点",
				field_searchExtension: "搜索扩展",
				field_promptIntervene: "提示词干预",
				tabNav: "插件导航",
				tabConfig: "配置",
				tabObservability: "观测",
				obsOverview: "概览",
				obsRecords: "记录",
				obsRange: "时间范围",
				obsRange_all: "全部",
				obsTargetFilter: "target",
				obsAllTargets: "全部 target",
				obsIncludeTests: "包含测试连接",
				obsRefresh: "刷新",
				obsRefreshing: "刷新中…",
				obsExportJsonl: "导出 JSONL",
				obsExportCsv: "导出 CSV",
				obsMetricCount: "搜索次数",
				obsMetricSuccess: "成功率",
				obsMetricP95: "P95 耗时",
				obsMetricSources: "平均来源",
				obsMetricSummary: "摘要覆盖",
				obsMetricEmptySource: "无来源率",
				obsMetricEmptyAnswer: "空答案率",
				obsMetricTruncated: "截断率",
				obsMetricTimeout: "超时率",
				obsTrendErrors: "错误数",
				obsTargetRanking: "Target 排行",
				obsEmpty: "还没有搜索记录",
				obsEmptyHint: "用当前配置运行一次测试连接，或等待下一次真实搜索。",
				obsEmptyFiltered: "没有符合条件的记录",
				obsEmptyFilteredHint: "调整时间范围、target 或状态筛选后再试。",
				obsClearFilters: "清除筛选",
				obsNoData: "暂无数据",
				obsTableTime: "时间",
				obsTableTarget: "target",
				obsTableQuery: "搜索词",
				obsTableDuration: "耗时",
				obsTableSources: "来源数",
				obsTableSummary: "摘要数",
				obsTableStatus: "状态",
				obsTableErrors: "错误",
				obsStatusOk: "成功",
				obsStatusFail: "失败",
				obsFilterStatus: "状态",
				obsAllStatuses: "全部状态",
				obsFilterQuery: "搜索词",
				obsFilterQueryHint: "按搜索词筛选，回车应用",
				obsLoadMore: "加载更多",
				obsLoadingMore: "加载中…",
				obsDetailsError: "错误",
				obsDetailsSources: "来源明细",
				obsDetailsKind: "类型",
				obsDetailsAnswer: "答案字符",
				obsDetailsRecordId: "记录 ID",
				obsDetailsSession: "会话",
				obsSourceSummary: "摘要",
				obsSourceSnippet: "快照",
				obsSourceNoTitle: "无标题",
				obsSourceNoHost: "无主机名",
				obsCopyJson: "复制 JSON",
				obsCopied: "已复制",
				obsCopyFailed: "复制失败",
				obsDataManagement: "数据管理",
				obsClearHint: "清空会删除全部观测记录，不可撤销。输入 DELETE 确认。",
				obsClearPlaceholder: "输入 DELETE",
				obsClear: "清空观测数据",
				obsClearing: "清空中…",
				obsCleared: "已清空 {count} 条记录",
				obsRecordsCaption: "搜索记录",
				obsTrend: "趋势",
				obsTrendSuccess: "成功率",
				obsTrendP95: "P95 耗时",
				obsTrendAria: "近 {buckets} 个时间桶，成功率 {min}–{max}",
				obsApplyFilters: "应用",
				obsDetailsQuery: "搜索词",
				obsAnswerEmpty: "该记录没有答案文本",
				obsRange_today: "今天",
				obsRange_week: "本周",
				obsRange_month: "本月",
				obsRange_quarter: "本季度",
				obsRange_year: "全年",
				obsImport: "导入历史搜索",
				obsImportHint: "扫描本地会话日志，把旧版本留下的 web_search 记录补进观测库；重复导入只补新增。",
				obsImporting: "导入中…",
				obsImportProgress: "导入中 {done}/{total}",
				obsStorage: "数据库状态",
				obsStorageSize: "库大小",
				obsStorageRows: "记录数",
				obsStorageSources: "来源行数",
				obsStorageRange: "记录时间跨度",
				obsHostRanking: "来源域名",
				obsHostDomain: "域名",
				obsHostSources: "来源数",
				obsErrorRanking: "失败码分布",
				obsErrorCode: "错误码",
				obsErrorCount: "次数",
				obsErrorLastMessage: "最近消息",
				obsAllErrorCodes: "全部错误码",
				obsErrorFilter: "错误码",
				obsImportDone: "扫描 {sessions} 个会话，导入 {imported} 条（识别 target {identified} 条），更新 {updated} 条，已存在 {skipped} 条，范围外 {filtered} 条",
				obsImportSqlite: "未找到 JSONL 会话日志：当前使用 SQLite 会话存储（sessions.sqlite），历史导入只读取 JSONL 日志。",
				obsRange_24h: "24 小时",
				obsRange_7d: "7 天",
				obsRange_30d: "30 天",
				obsRangeSince: "自 {date} 起",
				obsCalendarPrev: "上个月",
				obsCalendarNext: "下个月",
				obsRangeUntilNow: "至今",
				obsRangePickEnd: "再选结束日期",
				obsPrevPage: "上一页",
				obsNextPage: "下一页",
				obsPageNumber: "第 {page} 页",
				obsPageSize: "{size} 条/页",
				obsPageJump: "跳至",
				obsPageUnit: "页",
				obsPageSizeLabel: "每页条数",
				obsImportRange: "导入范围",
				obsHistoricalTarget: "历史记录",
				sidebarTitle: "网页搜索",
				cardSummary: "多协议网页搜索：配置搜索源与凭据，查看搜索观测与历史记录（完整入口在左侧栏「网页搜索」）。",
				cardEntryTitle: "网页搜索设置与观测",
				cardEntryDesc: "设置与观测已移至左侧边栏「网页搜索」独立面板：更宽的工作区、更清晰的厂商选择与实时搜索分析。",
				cardOpenConfig: "打开搜索设置",
				cardOpenObs: "打开观测概览",
				cardPinHint: "左侧栏入口默认固定显示；若被收纳进「更多」，可在「更多」菜单中重新固定。上方按钮可一键直达对应页面。",
				navGroupSearch: "搜索源",
				navGroupObs: "观测分析",
				navConfig: "搜索设置",
				navOverview: "观测概览",
				navRecords: "搜索记录",
				configIntro: "按「搜索方式 → 协议 → 厂商」选择搜索后端；留空字段使用组合默认值，保存后立即生效，无需重启。",
				overviewIntro: "搜索调用的成功率、耗时、来源质量与趋势分布，点击排行行可直接查看对应明细。",
				recordsIntro: "按状态、错误码或搜索词筛选每一次搜索，点击行展开回答正文与来源明细。",
				dataIntro: "查看本地观测库的存储占用，从旧会话补录历史搜索、导出数据，或彻底清空观测记录。",
				activeSource: "当前生效",
				keyConfiguredShort: "密钥已就绪",
				keyMissingShort: "未找到密钥",
				shapeInProtocolDesc: "在模型对话请求中附带搜索工具，由模型自主判断何时联网、边搜边答。",
				shapeStandaloneDesc: "直接调用独立检索接口，返回结构化网页来源与摘要，不经过模型对话回合。",
				activeBadge: "当前使用",
				savedTargetBadge: "已保存配置",
				docsLink: "接口文档",
				basicSection: "基础参数",
				basicSectionDesc: "端点地址、模型与返回条数等常用设置；留空即使用官方默认值。",
				credentialSection: "凭据与密钥",
				credentialSectionDesc: "通过凭据引用名从凭据服务/环境变量读取密钥，或直接粘贴新 Key 写入凭据库（不写入配置文件）。",
				refChainLabel: "生效引用链",
				toggleKeyVisibility: "显示 / 隐藏密钥",
				testUsesNewKey: "测试将使用刚输入的新 Key（不落盘）",
				advancedDesc: "搜索工具名、域名过滤、时效范围、摘要长度、思考参数与响应映射等进阶调优项。",
				advancedCount: "{count} 个字段",
				advancedConfigured: "{count} 项已设置",
				browsingOther: "当前正在浏览其他组合，尚未切换生效后端；当前生效的是「{active}」。确认无误后点击「保存」即可切换。",
				backToActive: "切回当前生效",
				allSaved: "配置已同步",
				saveSuccess: "已保存，立即生效",
				fixInvalidBeforeSave: "请先修正标红的无效字段",
				openObsShortcut: "查看观测",
				qualityMetricsTitle: "来源与回答质量",
				metricTargetsSub: "覆盖 {count} 个 target",
				metricSuccessSub: "{ok}/{total} 次成功",
				metricSourcesSub: "每次返回的平均引用数",
				clickRowHint: "点击行查看该 target 的记录",
				noErrorsTitle: "暂无失败记录",
				noErrorsHint: "当前筛选范围内所有搜索请求均成功完成。",
				clearSearch: "清空搜索词",
				obsTotalCount: "共 {count} 条",
				obsAnswerTitle: "回答正文",
				obsExportTitle: "导出观测数据",
				obsExportDesc: "导出应用当前时间范围、target 与「包含测试连接」筛选的全部匹配记录（不受分页限制）。",
				obsError: "请求失败",
				obsRetry: "重试"
			},
			en: {
				description: "Multi-protocol web search: in-protocol (Chat Completions / Responses / Anthropic Messages) and standalone search, selected by vendor.",
				loading: "Reading the configuration…",
				loadFailed: "The configuration could not be read; retry once the plugin service is available.",
				unsaved: "Unsaved",
				save: "Save",
				saving: "Saving…",
				discard: "Discard",
				shape: "Search kind",
				shapeInProtocol: "In-protocol search",
				shapeStandalone: "Standalone search",
				protocol: "Protocol",
				vendor: "Vendor",
				advanced: "Advanced",
				fieldPlaceholder: "Blank uses the default",
				unsupported: "Unsupported",
				full: "Full",
				degraded: "Degraded",
				custom: "Custom",
				unsupportedVendors: "Combinations not wired in this build (the vendor may still work in another protocol)",
				customNotice: "Custom endpoints are your responsibility; test after saving.",
				fillFromTemplate: "Prefill from a template (reference only)",
				templateFillHint: "Picking a template only fills the fields below; the template itself is not saved and the picker resets after use.",
				templatePlaceholder: "Pick a template…",
				templateUsed: "Last used: {name}",
				templateOverwrite: "\"{name}\" will overwrite the current configuration (including saved values)",
				templateApply: "Apply template",
				templateCancel: "Cancel",
				resetToSaved: "Reset to saved configuration",
				test: "Test",
				testing: "Testing…",
				testOk: "Connected",
				testFailed: "Test failed",
				testSources: "sources",
				testDegraded: "degraded",
				testNoSourcesByDesign: "this combination returns no sources",
				testNoSourcesPartial: "no sources: the search may not have run, or this run had no citable page",
				testNoSourcesFull: "no sources returned; check the tool name and endpoint",
				modelLockedHint: "This combination only supports this model; it cannot be changed.",
				apiKey: "API key",
				apiKeyHint: "Stored through the credentials service (~/.dsh/.credentials.yaml), never in the config file. Leave blank to keep the current key.",
				apiKeySet: "Key configured",
				apiKeyUnset: "No key",
				apiKeyByReference: "Depends on the credential reference",
				invalidPositive: "Enter a positive integer, or leave blank for the default.",
				invalidRange: "Enter an integer from 1 to {max}, or leave blank for the default.",
				invalidRefName: "Enter a valid credential reference name (letter or underscore first; letters, digits and underscores only).",
				invalidJson: "Enter a JSON object, or leave blank to omit it.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Standalone search",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Custom",
				opt_thinking_default: "default (follow model)",
				opt_thinking_disabled: "disabled (thinking off, faster)",
				opt_effort_empty: "not sent (follow model)",
				opt_effort_low: "low",
				opt_effort_medium: "medium",
				opt_effort_high: "high",
				opt_effort_xhigh: "xhigh",
				opt_effort_max: "max",
				opt_searchEngine_search_std: "search_std (Zhipu basic)",
				opt_searchEngine_search_pro: "search_pro (Zhipu advanced)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "No limit",
				opt_searchRecencyFilter_oneDay: "Past day",
				opt_searchRecencyFilter_oneWeek: "Past week",
				opt_searchRecencyFilter_oneMonth: "Past month",
				opt_searchRecencyFilter_oneYear: "Past year",
				opt_contentSize_medium: "medium (summary)",
				opt_contentSize_high: "high (detailed)",
				opt_searchStrategy_turbo: "turbo (fastest)",
				opt_searchStrategy_max: "max (deep)",
				opt_searchStrategy_agent: "agent",
				opt_searchStrategy_agent_max: "agent_max (agent + deep)",
				opt_freshness_empty: "not sent",
				opt_freshness_noLimit: "No limit",
				opt_freshness_oneDay: "Past day",
				opt_freshness_oneWeek: "Past week",
				opt_freshness_oneMonth: "Past month",
				opt_freshness_oneYear: "Past year",
				opt_searchContextSize_low: "low",
				opt_searchContextSize_medium: "medium",
				opt_searchContextSize_high: "high",
				opt_externalWebAccess_empty: "follow endpoint default (on)",
				opt_externalWebAccess_true: "true (live web)",
				opt_externalWebAccess_false: "false (cache/index only)",
				opt_returnTokenBudget_empty: "not sent",
				opt_returnTokenBudget_default: "default (standard budget)",
				opt_returnTokenBudget_unlimited: "unlimited (no cap)",
				opt_responseInclusion_empty: "default (full)",
				opt_responseInclusion_full: "full (return all blocks)",
				opt_responseInclusion_excluded: "excluded (drop consumed blocks)",
				hint_baseURL: "Endpoint prefix: official or a self-hosted gateway. Blank uses the combination default; protocol paths are appended by the plugin, so do not repeat /responses here.",
				hint_apiKeyEnv: "Credential reference: the key name in the credentials service or environment. Blank uses the combination default chain (e.g. ZAI_CODING_CN_API_KEY then ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Local timeout for one search. A timeout is recorded as WEB_PROVIDER_TIMEOUT instead of waiting for the tool budget; blank uses 25000, and test connections use 60000.",
				hint_model: "Model name; it must exist on this endpoint and support built-in search. Blank uses the combination default; a model without search support never searches.",
				hint_maxOutputTokens: "Output cap for one search turn (reasoning + tools + answer). It is a ceiling, not a reservation; too small a value truncates the turn and cuts search rounds.",
				hint_toolType: "Search tool name declared in tools[]. The default follows the vendor; pick a known spelling from the list or type a gateway-specific name. A wrong name means no search block appears.",
				hint_includeSources: "Ask for the complete source list (include). On real OpenAI endpoints the field is include-only; without it only citation annotations remain. Turn it off for gateways that reject it.",
				hint_reasoningEffort: "Reasoning level (reasoning.effort). The set is per-model; an unsupported level returns 400 and the plugin retries without it. Blank sends nothing.",
				hint_searchContextSize: "How much search context reaches the model: low saves tokens, medium balances, high is fuller. It affects latency and cost, not the source count.",
				hint_allowedDomains: "Only results from these domains, comma separated, without scheme. OpenAI caps at 100; it is mutually exclusive with blockedDomains (Anthropic returns 400, the plugin sends allowed first).",
				hint_blockedDomains: "Block these domains, comma separated, without scheme. Mutually exclusive with allowedDomains; support varies and unsupported gateways ignore it.",
				hint_excludedDomains: "Exclude these domains (OpenRouter). Some engines treat it as mutually exclusive with allowedDomains: Exa accepts both, others may return 400.",
				hint_userLocation: "Two-letter country code (e.g. US) for geographic bias. Some endpoints support it, others ignore it; Anthropic also accepts city/timezone, only the country is exposed here.",
				hint_maxUses: "Maximum search-tool calls per request. Once reached the endpoint returns an error result instead of searching, which bounds cost and latency.",
				hint_thinking: "default follows the model; disabled turns thinking off (faster, cheaper). Some models always think and answer 400 for disabled; the plugin retries without the switch.",
				hint_effort: "Anthropic output_config.effort level. Supported levels differ per model; a rejected level is retried without it. Blank sends nothing.",
				hint_searchEngine: "Zhipu search engine; pricing and capability differ: std basic, pro advanced, sogou and quark have their own quotas and limits.",
				hint_searchEngineCustom: "The engine value is defined by the gateway. Common spellings are listed (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, self-hosted searxng / google / bing); type any other value. On the Zhipu template a blank value sends search_std (the API requires it); other templates do not use this parameter.",
				hint_count: "Result count: 1-50 for Zhipu and DeepSeek, 1-20 for Kimi (values above are clamped). A request-supplied maxResults takes precedence; the configured value only applies when the request omits it. It is independent of the digest entry count.",
				hint_searchRecencyFilter: "Only pages published within this window. Narrower windows reduce recall but improve freshness-sensitive queries.",
				hint_contentSize: "Snippet size: medium saves tokens, high returns more detail at a higher price.",
				hint_searchDomainFilter: "Restrict source domains, comma separated, without scheme. Blank means unrestricted; unsupported engines ignore it.",
				hint_requireSearch: "Refuse to answer without search results, keeping answers grounded. Off by default; when on, an empty result set fails the request instead of answering from model knowledge.",
				hint_searchPrompt: "Result-fusion prompt controlling how search content is integrated. Blank uses the official default.",
				hint_searchStrategy: "Qwen search strategy: turbo fastest, max deepest, agent/agent_max agentic. Deeper strategies are slower and more expensive.",
				hint_forcedSearch: "Force a search even when the model thinks it is unnecessary. Use for must-be-online requests.",
				hint_freshness: "Only results within this window (Qwen). Blank means unrestricted; it is the Qwen counterpart of Zhipu recency.",
				hint_assignedSiteList: "Restrict to these sites, comma separated (Qwen). Blank means unrestricted; similar to Zhipu domain filtering.",
				hint_searchExtension: "Qwen search-extension parameter, passed through. Blank omits it; see Qwen docs for accepted values.",
				hint_promptIntervene: "Qwen prompt-intervention parameter, passed through. Blank omits it; leave alone unless you know the semantics.",
				hint_engine: "OpenRouter search engine: auto (native when available, else Exa), native (provider built-in), or exa/firecrawl/parallel/perplexity. Engines differ in price and capability.",
				hint_mode: "Engine-specific mode: Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Blank uses the engine default.",
				hint_maxCharacters: "Character cap per result. It takes precedence over searchContextSize when both are set; blank lets the engine choose.",
				hint_externalWebAccess: "Whether to fetch live pages: blank follows the endpoint default (on); false uses cache/index only, useful for reproducible or compliance-constrained runs.",
				hint_returnTokenBudget: "Content budget for one search run: default standard, unlimited removes the cap (slower, costlier). GPT-5+ reasoning models only.",
				hint_searchContentTypes: "Result types to request, comma separated: text and image. Including image also returns image results and works with the image count and caption fields.",
				hint_imageMaxResults: "Number of image results. 0 or blank disables image search; only applied when searchContentTypes includes image.",
				hint_imageCaption: "Ask for short image descriptions. Helpful for filtering and display, at a slightly larger response size.",
				hint_responseInclusion: "How search blocks appear: full returns everything, excluded drops blocks already consumed by code execution to save output tokens. web_search_20260318+ only.",
				hint_xSearch: "OpenRouter + xAI X/Twitter search parameters as a JSON object, e.g. {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Blank disables it.",
				hint_maxResults: "Results per search (OpenRouter 1-25, some engines 1-20). Combine with maxTotalResults to bound cost and context.",
				hint_maxTotalResults: "Cumulative result cap across all searches in one request. Once reached the endpoint tells the model to stop searching.",
				hint_includeContent: "Also return page content. This significantly increases response size and token usage; keep it off when titles and snippets suffice. On the Zhipu template it pins content_size to high; turn it off to control the snippet length yourself.",
				hint_digestEntries: "How many results the content digest includes (1-20). It only shapes the digest text; sources are not truncated. Blank uses 8.",
				hint_digestSnippetChars: "Maximum characters kept per digest entry (1-2000); longer snippets are truncated. Blank uses 200.",
				hint_timeoutSeconds: "Request timeout in seconds (Kimi 1-60). A timeout fails the search; raise it for long queries.",
				hint_oriQuestion: "Attach the user prompt that triggered this search (whitespace collapsed, cut to 128 characters) so DeepSeek can rank by intent. Omitted outside a session or without a user prompt; DeepSeek templates only.",
				hint_localization: "Localization IP for geographic ranking. Only a valid IPv4/IPv6 is sent; blank or malformed values are omitted.",
				hint_path: "Request path relative to baseURL. Required for custom gateways; fixed by the protocol for built-in targets.",
				hint_queryField: "Name of the query field in the request body. Blank uses the template default (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Name of the count field in the request body. Blank uses the template default (count for Zhipu/DeepSeek, limit for Kimi).",
				hint_resultsPath: "Dot path to the results array, e.g. data.items. Blank uses the template default (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Name of the URL field in each result. Blank uses the template default (link for Zhipu, url elsewhere).",
				hint_titleField: "Name of the title field in each result. Blank uses the template default (title).",
				hint_snippetField: "Name of the snippet field in each result. Blank uses the template default (content for Zhipu, snippet elsewhere).",
				hint_dateField: "Name of the date field in each result. Blank means dates are not parsed; set it only when the response carries one.",
				hint_contentField: "Name of the long-body field in each result. The body becomes the source summary (capped at 2000 characters, omitted when identical to snippet) and backs the content digest when snippet is empty; blank falls back to the summary field.",
				field_baseURL: "Endpoint",
				field_apiKeyEnv: "Credential reference",
				field_requestTimeoutMs: "Request timeout (ms)",
				field_model: "Model",
				field_maxOutputTokens: "Max output tokens",
				field_count: "Result count",
				field_maxUses: "Max search uses",
				field_searchEngine: "Search engine",
				field_searchRecencyFilter: "Recency",
				field_contentSize: "Snippet size",
				field_searchDomainFilter: "Domain filter",
				field_requireSearch: "Require search",
				field_searchPrompt: "Search prompt",
				field_reasoningEffort: "Thinking effort",
				field_thinking: "Thinking mode",
				field_effort: "Effort",
				field_includeSources: "Request full sources",
				field_includeContent: "Include content",
				field_digestEntries: "Digest entries",
				field_digestSnippetChars: "Chars per digest entry",
				field_timeoutSeconds: "Timeout (s)",
				field_oriQuestion: "Original question",
				field_localization: "Localization IP",
				field_path: "Request path",
				field_template: "Compatible template",
				field_toolType: "Search tool name",
				field_queryField: "Query field",
				field_countField: "Count field",
				field_resultsPath: "Results path",
				field_urlField: "URL field",
				field_titleField: "Title field",
				field_snippetField: "Snippet field",
				field_dateField: "Date field",
				field_contentField: "Content field",
				field_searchContextSize: "Search context size",
				field_allowedDomains: "Allowed domains",
				field_blockedDomains: "Blocked domains",
				field_excludedDomains: "Excluded domains",
				field_userLocation: "User location",
				field_engine: "Engine",
				field_mode: "Engine mode",
				field_maxCharacters: "Max chars per result",
				field_externalWebAccess: "Live web access",
				field_returnTokenBudget: "Return token budget",
				field_searchContentTypes: "Search content types",
				field_imageMaxResults: "Image max results",
				field_imageCaption: "Image captions",
				field_responseInclusion: "Response inclusion",
				field_xSearch: "X search (JSON)",
				field_maxResults: "Max results",
				field_maxTotalResults: "Max total results",
				field_searchStrategy: "Search strategy",
				field_forcedSearch: "Force search",
				field_freshness: "Freshness",
				field_assignedSiteList: "Assigned sites",
				field_searchExtension: "Search extension",
				field_promptIntervene: "Prompt intervention",
				tabNav: "Plugin navigation",
				tabConfig: "Configuration",
				tabObservability: "Observability",
				obsOverview: "Overview",
				obsRecords: "Records",
				obsRange: "Range",
				obsRange_all: "All",
				obsTargetFilter: "Target",
				obsAllTargets: "All targets",
				obsIncludeTests: "Include test connections",
				obsRefresh: "Refresh",
				obsRefreshing: "Refreshing…",
				obsExportJsonl: "Export JSONL",
				obsExportCsv: "Export CSV",
				obsMetricCount: "Searches",
				obsMetricSuccess: "Success rate",
				obsMetricP95: "P95 latency",
				obsMetricSources: "Avg. sources",
				obsMetricSummary: "Summary coverage",
				obsMetricEmptySource: "Empty source",
				obsMetricEmptyAnswer: "Empty answer",
				obsMetricTruncated: "Truncated",
				obsMetricTimeout: "Timeout rate",
				obsTrendErrors: "Errors",
				obsTargetRanking: "Target ranking",
				obsEmpty: "No searches yet",
				obsEmptyHint: "Run a test connection with the current configuration, or wait for the next real search.",
				obsEmptyFiltered: "No records match these filters",
				obsEmptyFilteredHint: "Adjust the range, target or status filter and try again.",
				obsClearFilters: "Clear filters",
				obsNoData: "No data",
				obsTableTime: "Time",
				obsTableTarget: "Target",
				obsTableQuery: "Query",
				obsTableDuration: "Duration",
				obsTableSources: "Sources",
				obsTableSummary: "Summaries",
				obsTableStatus: "Status",
				obsTableErrors: "Errors",
				obsStatusOk: "OK",
				obsStatusFail: "Failed",
				obsFilterStatus: "Status",
				obsAllStatuses: "All statuses",
				obsFilterQuery: "Query",
				obsFilterQueryHint: "Filter by query, Enter to apply",
				obsLoadMore: "Load more",
				obsLoadingMore: "Loading…",
				obsDetailsError: "Error",
				obsDetailsSources: "Sources",
				obsDetailsKind: "Kind",
				obsDetailsAnswer: "Answer chars",
				obsDetailsRecordId: "Record ID",
				obsDetailsSession: "Session",
				obsSourceSummary: "Summary",
				obsSourceSnippet: "Snippet",
				obsSourceNoTitle: "No title",
				obsSourceNoHost: "No host",
				obsCopyJson: "Copy JSON",
				obsCopied: "Copied",
				obsCopyFailed: "Copy failed",
				obsDataManagement: "Data management",
				obsClearHint: "Clearing deletes every observation and cannot be undone. Type DELETE to confirm.",
				obsClearPlaceholder: "Type DELETE",
				obsClear: "Clear observations",
				obsClearing: "Clearing…",
				obsCleared: "Cleared {count} records",
				obsRecordsCaption: "Search records",
				obsTrend: "Trend",
				obsTrendSuccess: "Success rate",
				obsTrendP95: "P95 latency",
				obsTrendAria: "Across {buckets} buckets, success rate {min}–{max}",
				obsApplyFilters: "Apply",
				obsDetailsQuery: "Query",
				obsAnswerEmpty: "No answer text recorded",
				obsRange_today: "Today",
				obsRange_week: "This week",
				obsRange_month: "This month",
				obsRange_quarter: "This quarter",
				obsRange_year: "This year",
				obsImport: "Import search history",
				obsImportHint: "Scan local session logs to backfill web_search records from older versions; re-running adds only new ones.",
				obsImporting: "Importing…",
				obsImportProgress: "Importing {done}/{total}",
				obsStorage: "Database status",
				obsStorageSize: "Database size",
				obsStorageRows: "Records",
				obsStorageSources: "Source rows",
				obsStorageRange: "Record range",
				obsHostRanking: "Source domains",
				obsHostDomain: "Domain",
				obsHostSources: "Sources",
				obsErrorRanking: "Top errors",
				obsErrorCode: "Error code",
				obsErrorCount: "Count",
				obsErrorLastMessage: "Last message",
				obsAllErrorCodes: "All error codes",
				obsErrorFilter: "Error code",
				obsImportDone: "Scanned {sessions} sessions, imported {imported} (target identified for {identified}), updated {updated}, already present {skipped}, out of range {filtered}",
				obsImportSqlite: "No JSONL session logs found: this profile stores sessions in SQLite (sessions.sqlite), and historical import reads JSONL logs only.",
				obsRange_24h: "24 hours",
				obsRange_7d: "7 days",
				obsRange_30d: "30 days",
				obsRangeSince: "Since {date}",
				obsCalendarPrev: "Previous month",
				obsCalendarNext: "Next month",
				obsRangeUntilNow: "Until now",
				obsRangePickEnd: "Pick an end date",
				obsPrevPage: "Previous page",
				obsNextPage: "Next page",
				obsPageNumber: "Page {page}",
				obsPageSize: "{size} per page",
				obsPageJump: "Go to",
				obsPageUnit: "page",
				obsPageSizeLabel: "Rows per page",
				obsImportRange: "Import range",
				obsHistoricalTarget: "History",
				sidebarTitle: "Web Search",
				cardSummary: "Multi-protocol web search: configure providers and keys and inspect search observability (full workspace in the left sidebar under Web Search).",
				cardEntryTitle: "Web Search Settings & Observability",
				cardEntryDesc: "Settings and observability now live in the dedicated Web Search panel in the left sidebar: a wider workspace, clearer provider cards and live search analytics.",
				cardOpenConfig: "Open Settings",
				cardOpenObs: "Open Observability",
				cardPinHint: "The sidebar entry is pinned by default. If tucked under More, you can pin it again from that menu. Use the buttons above to jump straight to a page.",
				navGroupSearch: "Search",
				navGroupObs: "Observability",
				navConfig: "Settings",
				navOverview: "Overview",
				navRecords: "Records",
				configIntro: "Pick a backend by search shape, protocol and vendor. Blank fields use the combination's defaults; saving takes effect immediately without a restart.",
				overviewIntro: "Success rate, latency, source quality and trends across searches. Click a ranking row to inspect matching records.",
				recordsIntro: "Filter searches by status, error code or query. Expand any row to read its answer and source details.",
				dataIntro: "Inspect local storage usage, backfill historical searches from session logs, export records, or permanently clear observations.",
				activeSource: "Active source",
				keyConfiguredShort: "Key configured",
				keyMissingShort: "No API key found",
				shapeInProtocolDesc: "Attach a search tool to model requests so the model decides when to search while answering.",
				shapeStandaloneDesc: "Call a standalone search API directly for structured web sources and snippets, with no model turn.",
				activeBadge: "In use",
				savedTargetBadge: "Configured",
				docsLink: "API docs",
				basicSection: "Basic Parameters",
				basicSectionDesc: "Endpoint, model and result-count settings. Leave blank to use official defaults.",
				credentialSection: "Credentials & API Key",
				credentialSectionDesc: "Resolve keys from credential references (credentials service / environment variables), or paste a new API key to store in the credentials vault — never in the config file.",
				refChainLabel: "Credential chain",
				toggleKeyVisibility: "Show / hide API key",
				testUsesNewKey: "Test uses the new key you typed (not saved yet)",
				advancedDesc: "Tool names, domain filters, recency, snippet length, reasoning parameters and response mapping for fine-tuning.",
				advancedCount: "{count} fields",
				advancedConfigured: "{count} set",
				browsingOther: "You are viewing a different combination — it is not live yet. The active backend is \"{active}\". Save to switch to this one.",
				backToActive: "Back to active",
				allSaved: "All changes saved",
				saveSuccess: "Saved and active now",
				fixInvalidBeforeSave: "Fix invalid fields before saving",
				openObsShortcut: "View Observability",
				qualityMetricsTitle: "Source & Answer Quality",
				metricTargetsSub: "Across {count} targets",
				metricSuccessSub: "{ok}/{total} succeeded",
				metricSourcesSub: "Avg. sources per call",
				clickRowHint: "Click a row to inspect records",
				noErrorsTitle: "No failures recorded",
				noErrorsHint: "Every search in the selected filters succeeded.",
				clearSearch: "Clear query",
				obsTotalCount: "{count} records",
				obsAnswerTitle: "Answer text",
				obsExportTitle: "Export Observations",
				obsExportDesc: "Exports all matching records under the current range, target and test-inclusion filters (not limited by pagination).",
				obsError: "Request failed",
				obsRetry: "Retry"
			},
			ja: {
				description: "マルチプロトコルのウェブ検索：プロトコル内蔵（Chat Completions / Responses / Anthropic Messages）とスタンドアロン検索を、ベンダーごとに選択。",
				loading: "設定を読み込み中…",
				loadFailed: "設定を読み込めませんでした。プラグインサービスが利用可能になってから再試行してください。",
				unsaved: "未保存",
				save: "保存",
				saving: "保存中…",
				discard: "変更を破棄",
				shape: "検索方式",
				shapeInProtocol: "プロトコル内蔵検索",
				shapeStandalone: "スタンドアロン検索",
				protocol: "プロトコル",
				vendor: "ベンダー",
				advanced: "詳細オプション",
				fieldPlaceholder: "空欄は既定値",
				unsupported: "非対応",
				full: "完全",
				degraded: "縮退",
				custom: "カスタム",
				unsupportedVendors: "本ビルドで未接続の組み合わせ（ベンダー自体が別プロトコルで使えないわけではありません）",
				customNotice: "カスタム接続はゲートウェイの動作をご自身で確認してください。保存後にテストできます。",
				fillFromTemplate: "テンプレートから入力（参考用）",
				templateFillHint: "テンプレートを選ぶと下の項目だけが埋まります。テンプレート自体は保存されず、選択は使用後にリセットされます。",
				templatePlaceholder: "テンプレートを選択…",
				templateUsed: "前回使用：{name}",
				templateOverwrite: "「{name}」は現在の設定（保存済みの値を含む）を上書きします",
				templateApply: "テンプレートを適用",
				templateCancel: "キャンセル",
				resetToSaved: "保存済み設定に戻す",
				test: "接続テスト",
				testing: "テスト中…",
				testOk: "接続成功",
				testFailed: "テスト失敗",
				testSources: "件のソース",
				testDegraded: "縮退した組み合わせ",
				testNoSourcesByDesign: "この組み合わせはソースを返しません",
				testNoSourcesPartial: "ソースなし：検索が実行されていないか、引用可能なページがありませんでした",
				testNoSourcesFull: "ソースが返りません。ツール名とエンドポイントを確認してください",
				modelLockedHint: "この組み合わせはこのモデルのみ対応しており、変更できません。",
				apiKey: "API キー",
				apiKeyHint: "資格情報サービス（~/.dsh/.credentials.yaml）経由で書き込みのみ保存し、設定ファイルには書き込みません。空欄は現在のキーを維持します。",
				apiKeySet: "キー設定済み",
				apiKeyUnset: "キー未設定",
				apiKeyByReference: "資格情報参照に依存",
				invalidPositive: "正の整数を入力してください。空欄は既定値です。",
				invalidRange: "1〜{max} の整数を入力してください。空欄は既定値です。",
				invalidRefName: "有効な資格情報参照名を入力してください（先頭は英字かアンダースコア、以降は英数字とアンダースコアのみ）。",
				invalidJson: "JSON オブジェクトを入力してください。空欄なら送信しません。",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "スタンドアロン検索",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "カスタム",
				opt_thinking_default: "default（モデルに従う）",
				opt_thinking_disabled: "disabled（思考オフ、高速・低コスト）",
				opt_effort_empty: "送信しない（モデルに従う）",
				opt_effort_low: "low（低）",
				opt_effort_medium: "medium（中）",
				opt_effort_high: "high（高）",
				opt_effort_xhigh: "xhigh（超高）",
				opt_effort_max: "max（最高）",
				opt_searchEngine_search_std: "search_std（Zhipu 基本）",
				opt_searchEngine_search_pro: "search_pro（Zhipu 詳細）",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou（Sogou）",
				opt_searchEngine_search_pro_quark: "search_pro_quark（Quark）",
				opt_searchRecencyFilter_noLimit: "制限なし",
				opt_searchRecencyFilter_oneDay: "過去 1 日",
				opt_searchRecencyFilter_oneWeek: "過去 1 週間",
				opt_searchRecencyFilter_oneMonth: "過去 1 か月",
				opt_searchRecencyFilter_oneYear: "過去 1 年",
				opt_contentSize_medium: "medium（要約）",
				opt_contentSize_high: "high（詳細）",
				opt_searchStrategy_turbo: "turbo（最速）",
				opt_searchStrategy_max: "max（深い）",
				opt_searchStrategy_agent: "agent（エージェント）",
				opt_searchStrategy_agent_max: "agent_max（エージェント＋深い）",
				opt_freshness_empty: "送信しない",
				opt_freshness_noLimit: "制限なし",
				opt_freshness_oneDay: "過去 1 日",
				opt_freshness_oneWeek: "過去 1 週間",
				opt_freshness_oneMonth: "過去 1 か月",
				opt_freshness_oneYear: "過去 1 年",
				opt_searchContextSize_low: "low（少量）",
				opt_searchContextSize_medium: "medium（均衡）",
				opt_searchContextSize_high: "high（多め）",
				opt_externalWebAccess_empty: "エンドポイント既定に従う（オン）",
				opt_externalWebAccess_true: "true（リアルタイム Web）",
				opt_externalWebAccess_false: "false（キャッシュ/インデックスのみ）",
				opt_returnTokenBudget_empty: "送信しない",
				opt_returnTokenBudget_default: "default（標準予算）",
				opt_returnTokenBudget_unlimited: "unlimited（上限なし）",
				opt_responseInclusion_empty: "既定（full）",
				opt_responseInclusion_full: "full（すべてのブロックを返す）",
				opt_responseInclusion_excluded: "excluded（消費済みブロックを省略）",
				hint_baseURL: "エンドポイントのプレフィックス：公式または自前のゲートウェイ。空欄は組み合わせの既定値。プロトコルのパスはプラグインが付加するため、ここに /responses などを重複して書かないでください。",
				hint_apiKeyEnv: "資格情報参照：資格情報サービスまたは環境変数のキー名。空欄は組み合わせの既定チェーン（例：ZAI_CODING_CN_API_KEY → ZHIPU_API_KEY）。",
				hint_requestTimeoutMs: "1 回の検索に対するローカルタイムアウト。ツール層の共通キャンセルを待たず WEB_PROVIDER_TIMEOUT として記録します。空欄は 25000、接続テストは 60000。",
				hint_model: "モデル名。このエンドポイントに存在し、内蔵検索に対応している必要があります。空欄は組み合わせの既定値。検索非対応モデルでは検索されません。",
				hint_maxOutputTokens: "1 回の検索ターンの出力上限（推論＋ツール＋回答）。上限であり予約ではありません。小さすぎるとターンが切り詰められ、検索ラウンドが削られます。",
				hint_toolType: "tools[] に宣言する検索ツール名。既定値はベンダーごと。一覧から既知の表記を選ぶか、ゲートウェイ固有の名前を入力してください。誤ると検索ブロックが返りません。",
				hint_includeSources: "完全なソース一覧を要求（include）。OpenAI 公式では include 専用で、ない場合は引用注釈だけになります。拒否するゲートウェイではオフにしてください。",
				hint_reasoningEffort: "推論レベル（reasoning.effort）。対応値はモデルごと。未対応値は 400 を返すため、プラグインはそのパラメータを外して再試行します。空欄は送信しません。",
				hint_searchContextSize: "検索コンテキストをモデルへ渡す量：low はトークン節約、medium は均衡、high はより完全。レイテンシと費用に影響し、ソース数は保証しません。",
				hint_allowedDomains: "これらのドメインの結果のみ返します。カンマ区切り、プロトコルなし。OpenAI は最大 100 件。blockedDomains とは排他（Anthropic は同時送信で 400、プラグインは allowed を優先）。",
				hint_blockedDomains: "これらのドメインを除外します。カンマ区切り、プロトコルなし。allowedDomains と排他。対応状況は様々で、非対応ゲートウェイは無視します。",
				hint_excludedDomains: "これらのドメインを除外します（OpenRouter）。一部エンジンでは allowedDomains と排他：Exa は併用可、他は 400 の可能性。",
				hint_userLocation: "2 文字の国コード（例：US）で地域バイアス。対応はエンドポイント次第で、非対応なら無視されます。Anthropic は都市/タイムゾーンも受けますが、ここでは国のみ公開。",
				hint_maxUses: "1 リクエストあたりの検索ツール呼び出し上限。到達するとエンドポイントは検索せずエラー結果を返し、費用とレイテンシを抑えます。",
				hint_thinking: "default はモデルに従う。disabled は思考をオフにし高速・低コスト。常時思考するモデルは disabled で 400 を返すため、プラグインはスイッチを外して再試行します。",
				hint_effort: "Anthropic の output_config.effort レベル。対応レベルはモデルごと。拒否された場合は外して再試行します。空欄は送信しません。",
				hint_searchEngine: "Zhipu の検索エンジン。価格と能力が異なります：std 基本、pro 詳細、sogou と quark は独自の割当と制限。",
				hint_searchEngineCustom: "エンジン値はゲートウェイが定義します。代表的な表記を列挙しています（Zhipu search_std / search_pro、OpenRouter auto / exa / perplexity、自前 searxng / google / bing）。その他の値も入力できます。Zhipu テンプレートで空欄なら search_std を送信（API 必須）。他のテンプレートはこのパラメータを使いません。",
				hint_count: "結果件数：Zhipu と DeepSeek は 1-50、Kimi は 1-20（超過はクランプ）。リクエストの maxResults が優先され、設定値はリクエストで未指定のときだけ有効。ダイジェスト件数とは独立です。",
				hint_searchRecencyFilter: "この期間に公開されたページのみ。狭いほど再現率は下がりますが、鮮度が重要なクエリに有効。",
				hint_contentSize: "要約の長さ：medium はトークン節約、high は詳細だが高コスト。",
				hint_searchDomainFilter: "ソースのドメインを制限。カンマ区切り、プロトコルなし。空欄は無制限。非対応エンジンは無視します。",
				hint_requireSearch: "検索結果がない場合は回答を拒否し、根拠を保ちます。既定はオフ。オンで結果が空なら、モデル知識で答える代わりに失敗します。",
				hint_searchPrompt: "結果統合プロンプト。検索内容の組み込み方を制御。空欄は公式既定。",
				hint_searchStrategy: "Qwen の検索戦略：turbo 最速、max 最深、agent/agent_max エージェント。深いほど低速・高コスト。",
				hint_forcedSearch: "モデルが不要と判断しても検索を強制。必ずオンラインにしたい場合に使用。",
				hint_freshness: "この期間内の結果のみ（Qwen）。空欄は無制限。Zhipu の時間範囲に相当。",
				hint_assignedSiteList: "これらのサイトに限定（カンマ区切り、Qwen）。空欄は無制限。Zhipu のドメイン制限に類似。",
				hint_searchExtension: "Qwen の検索拡張パラメータをそのまま転送。空欄は送信しません。有効値は Qwen のドキュメント参照。",
				hint_promptIntervene: "Qwen のプロンプト介入パラメータをそのまま転送。空欄は送信しません。意味を理解している場合以外は変更しないでください。",
				hint_engine: "OpenRouter の検索エンジン：auto（ネイティブがあればそれ、なければ Exa）、native（プロバイダー内蔵）、exa/firecrawl/parallel/perplexity。価格と能力は異なります。",
				hint_mode: "エンジン固有モード：Exa は instant/fast/auto/deep-lite/deep/deep-reasoning、Parallel は turbo/fast/basic/advanced。空欄はエンジン既定。",
				hint_maxCharacters: "1 結果あたりの文字数上限。searchContextSize と併用時はこちらが優先。空欄はエンジン任せ。",
				hint_externalWebAccess: "リアルタイムのウェブ取得：空欄はエンドポイント既定（オン）、false はキャッシュ/インデックスのみ。再現性やコンプライアンス制約がある場合に有効。",
				hint_returnTokenBudget: "1 回の検索で返す内容の予算：default 標準、unlimited 上限なし（低速・高コスト）。GPT-5+ 推論モデルのみ。",
				hint_searchContentTypes: "要求する結果タイプ（カンマ区切り）：text と image。image を含めると画像結果も返し、画像件数と説明の項目が有効になります。",
				hint_imageMaxResults: "画像結果の数。0 または空欄で画像検索なし。searchContentTypes に image が含まれる場合のみ有効。",
				hint_imageCaption: "画像結果に短い説明を要求。絞り込みと表示に有用で、応答はやや大きくなります。",
				hint_responseInclusion: "検索ブロックの返し方：full はすべて、excluded はコード実行で消費済みのブロックを省略して出力トークンを節約。web_search_20260318+ のみ。",
				hint_xSearch: "OpenRouter と xAI の X/Twitter 検索パラメータを JSON オブジェクトで指定。例：{\"allowed_x_handles\":[\"OpenRouterAI\"]}。空欄は無効。",
				hint_maxResults: "1 検索あたりの結果数（OpenRouter 1-25、一部エンジン 1-20）。maxTotalResults と併用して費用とコンテキストを制限。",
				hint_maxTotalResults: "1 リクエスト内の全検索の累計結果上限。到達するとエンドポイントはモデルに検索停止を指示。",
				hint_includeContent: "ページ本文も返します。応答サイズとトークン消費が大きく増えます。タイトルと要約で足りるならオフのままに。Zhipu テンプレートでは content_size を high に固定。要約長を自分で制御するならオフ。",
				hint_digestEntries: "content ダイジェストに含める結果数（1-20）。ダイジェスト文だけを調整し、sources は切り詰めません。空欄は 8。",
				hint_digestSnippetChars: "ダイジェスト各項目の最大文字数（1-2000）。超過分は切り詰め。空欄は 200。",
				hint_timeoutSeconds: "リクエストのタイムアウト秒（Kimi 1-60）。タイムアウトで検索失敗。長いクエリでは増やしてください。",
				hint_oriQuestion: "この検索を起こしたユーザーの発話を添付（空白を畳み、128 文字に切断）し、DeepSeek が意図で順位付けできるようにします。セッション外やユーザー発話がない場合は省略。DeepSeek テンプレートのみ。",
				hint_localization: "地域ランキング用のローカライズ IP。有効な IPv4/IPv6 のみ送信。空欄または不正値は省略。",
				hint_path: "baseURL からの相対リクエストパス。カスタムゲートウェイでは必須。組み込みターゲットではプロトコルが固定。",
				hint_queryField: "リクエスト本文のクエリフィールド名。空欄はテンプレート既定（Zhipu search_query、DeepSeek query、Kimi text_query）。",
				hint_countField: "リクエスト本文の件数フィールド名。空欄はテンプレート既定（Zhipu/DeepSeek は count、Kimi は limit）。",
				hint_resultsPath: "結果配列へのドットパス（例：data.items）。空欄はテンプレート既定（Zhipu search_result、DeepSeek results、Kimi search_results）。",
				hint_urlField: "各結果の URL フィールド名。空欄はテンプレート既定（Zhipu は link、他は url）。",
				hint_titleField: "各結果のタイトルフィールド名。空欄はテンプレート既定（title）。",
				hint_snippetField: "各結果の要約フィールド名。空欄はテンプレート既定（Zhipu は content、他は snippet）。",
				hint_dateField: "各結果の日付フィールド名。空欄は日付を解析しません。応答に日付がある場合のみ設定。",
				hint_contentField: "各結果の長文フィールド名。本文は source.summary になります（1 件 2000 文字上限、snippet と同じなら省略）。snippet が空のときは content ダイジェストのフォールバックにもなり、空欄は summary フィールドにフォールバックします。",
				field_baseURL: "エンドポイント",
				field_apiKeyEnv: "資格情報参照",
				field_requestTimeoutMs: "リクエストタイムアウト（ミリ秒）",
				field_model: "モデル",
				field_maxOutputTokens: "出力上限",
				field_count: "結果件数",
				field_maxUses: "検索回数上限",
				field_searchEngine: "検索エンジン",
				field_searchRecencyFilter: "時間範囲",
				field_contentSize: "要約長",
				field_searchDomainFilter: "ドメイン制限",
				field_requireSearch: "検索を必須化",
				field_searchPrompt: "検索プロンプト",
				field_reasoningEffort: "思考強度",
				field_thinking: "思考モード",
				field_effort: "思考レベル",
				field_includeSources: "完全なソースを要求",
				field_includeContent: "本文を含める",
				field_digestEntries: "ダイジェスト件数",
				field_digestSnippetChars: "各ダイジェストの文字上限",
				field_timeoutSeconds: "タイムアウト（秒）",
				field_oriQuestion: "元の質問",
				field_localization: "ローカライズ IP",
				field_path: "リクエストパス",
				field_template: "互換テンプレート",
				field_toolType: "検索ツール名",
				field_queryField: "クエリフィールド名",
				field_countField: "件数フィールド名",
				field_resultsPath: "結果配列パス",
				field_urlField: "URL フィールド名",
				field_titleField: "タイトルフィールド名",
				field_snippetField: "要約フィールド名",
				field_dateField: "日付フィールド名",
				field_contentField: "正文字段名",
				field_searchContextSize: "検索コンテキストサイズ",
				field_allowedDomains: "許可ドメイン",
				field_blockedDomains: "ブロックドメイン",
				field_excludedDomains: "除外ドメイン",
				field_userLocation: "ユーザー地域",
				field_engine: "エンジン",
				field_mode: "エンジンモード",
				field_maxCharacters: "1 結果の最大文字数",
				field_externalWebAccess: "リアルタイム Web",
				field_returnTokenBudget: "返却トークン予算",
				field_searchContentTypes: "検索コンテンツ種別",
				field_imageMaxResults: "画像結果数",
				field_imageCaption: "画像の説明",
				field_responseInclusion: "応答の包含モード",
				field_xSearch: "X 検索パラメータ（JSON）",
				field_maxResults: "1 回の結果数",
				field_maxTotalResults: "総結果数",
				field_searchStrategy: "検索戦略",
				field_forcedSearch: "検索を強制",
				field_freshness: "鮮度",
				field_assignedSiteList: "限定サイト",
				field_searchExtension: "検索拡張",
				field_promptIntervene: "プロンプト介入",
				tabNav: "プラグインのナビゲーション",
				tabConfig: "設定",
				tabObservability: "観測",
				obsOverview: "概要",
				obsRecords: "記録",
				obsRange: "期間",
				obsRange_all: "すべて",
				obsTargetFilter: "ターゲット",
				obsAllTargets: "すべてのターゲット",
				obsIncludeTests: "接続テストを含める",
				obsRefresh: "更新",
				obsRefreshing: "更新中…",
				obsExportJsonl: "JSONL を書き出す",
				obsExportCsv: "CSV を書き出す",
				obsMetricCount: "検索回数",
				obsMetricSuccess: "成功率",
				obsMetricP95: "P95 遅延",
				obsMetricSources: "平均ソース数",
				obsMetricSummary: "要約カバー率",
				obsMetricEmptySource: "ソースなし率",
				obsMetricEmptyAnswer: "空回答率",
				obsMetricTruncated: "切り詰め率",
				obsMetricTimeout: "タイムアウト率",
				obsTrendErrors: "エラー数",
				obsTargetRanking: "ターゲット別ランキング",
				obsEmpty: "検索記録がありません",
				obsEmptyHint: "現在の設定で接続テストを実行するか、次の検索を待ってください。",
				obsEmptyFiltered: "条件に一致する記録がありません",
				obsEmptyFilteredHint: "期間・ターゲット・状態の絞り込みを変更して再試行してください。",
				obsClearFilters: "絞り込みを解除",
				obsNoData: "データなし",
				obsTableTime: "時刻",
				obsTableTarget: "ターゲット",
				obsTableQuery: "検索語",
				obsTableDuration: "所要時間",
				obsTableSources: "ソース数",
				obsTableSummary: "要約数",
				obsTableStatus: "状態",
				obsTableErrors: "エラー",
				obsStatusOk: "成功",
				obsStatusFail: "失敗",
				obsFilterStatus: "状態",
				obsAllStatuses: "すべての状態",
				obsFilterQuery: "検索語",
				obsFilterQueryHint: "検索語で絞り込み、Enter で適用",
				obsLoadMore: "さらに読み込む",
				obsLoadingMore: "読み込み中…",
				obsDetailsError: "エラー",
				obsDetailsSources: "ソースの詳細",
				obsDetailsKind: "種類",
				obsDetailsAnswer: "回答文字数",
				obsDetailsRecordId: "レコード ID",
				obsDetailsSession: "セッション",
				obsSourceSummary: "要約",
				obsSourceSnippet: "スニペット",
				obsSourceNoTitle: "タイトルなし",
				obsSourceNoHost: "ホスト名なし",
				obsCopyJson: "JSON をコピー",
				obsCopied: "コピーしました",
				obsCopyFailed: "コピーに失敗しました",
				obsDataManagement: "データ管理",
				obsClearHint: "消去するとすべての観測記録が削除され、元に戻せません。DELETE と入力して確認してください。",
				obsClearPlaceholder: "DELETE と入力",
				obsClear: "観測データを消去",
				obsClearing: "消去中…",
				obsCleared: "{count} 件の記録を消去しました",
				obsRecordsCaption: "検索記録",
				obsTrend: "推移",
				obsTrendSuccess: "成功率",
				obsTrendP95: "P95 遅延",
				obsTrendAria: "{buckets} 個の時間バケットで成功率 {min}–{max}",
				obsApplyFilters: "適用",
				obsDetailsQuery: "検索語",
				obsAnswerEmpty: "この記録には回答テキストがありません",
				obsRange_today: "今日",
				obsRange_week: "今週",
				obsRange_month: "今月",
				obsRange_quarter: "今四半期",
				obsRange_year: "今年",
				obsImport: "検索履歴をインポート",
				obsImportHint: "ローカルセッションログを走査し、旧バージョンの web_search 記録を補完します。再実行時は新しい分だけ追加します。",
				obsImporting: "インポート中…",
				obsImportProgress: "インポート中 {done}/{total}",
				obsStorage: "データベース状態",
				obsStorageSize: "DB サイズ",
				obsStorageRows: "レコード数",
				obsStorageSources: "ソース行数",
				obsStorageRange: "記録期間",
				obsHostRanking: "ソースドメイン",
				obsHostDomain: "ドメイン",
				obsHostSources: "ソース数",
				obsErrorRanking: "エラーコード分布",
				obsErrorCode: "エラーコード",
				obsErrorCount: "回数",
				obsErrorLastMessage: "最新メッセージ",
				obsAllErrorCodes: "すべてのエラーコード",
				obsErrorFilter: "エラーコード",
				obsImportDone: "{sessions} セッションを走査、{imported} 件を追加（target 識別 {identified} 件）、{updated} 件を更新、既存 {skipped} 件、範囲外 {filtered} 件",
				obsImportSqlite: "JSONL のセッションログが見つかりません。このプロファイルは SQLite（sessions.sqlite）にセッションを保存しており、履歴インポートは JSONL ログのみ対応です。",
				obsRange_24h: "24 時間",
				obsRange_7d: "7 日間",
				obsRange_30d: "30 日間",
				obsRangeSince: "{date} 以降",
				obsCalendarPrev: "前の月",
				obsCalendarNext: "次の月",
				obsRangeUntilNow: "現在まで",
				obsRangePickEnd: "終了日を選択",
				obsPrevPage: "前のページ",
				obsNextPage: "次のページ",
				obsPageNumber: "{page} ページ",
				obsPageSize: "{size} 件/ページ",
				obsPageJump: "移動",
				obsPageUnit: "ページ",
				obsPageSizeLabel: "1 ページあたりの件数",
				obsImportRange: "インポート範囲",
				obsHistoricalTarget: "履歴",
				sidebarTitle: "ウェブ検索",
				cardSummary: "マルチプロトコルのウェブ検索：検索先と認証情報の設定、検索の観測と履歴（完全な画面は左サイドバーの「ウェブ検索」）。",
				cardEntryTitle: "ウェブ検索の設定と観測",
				cardEntryDesc: "設定と観測は左サイドバーの「ウェブ検索」専用パネルに移動しました。より広い作業領域で、プロバイダー選択や検索分析を快適に行えます。",
				cardOpenConfig: "検索設定を開く",
				cardOpenObs: "観測を開く",
				cardPinHint: "サイドバーの項目はデフォルトで固定表示されます。「その他」に収納された場合は、「その他」メニューから再固定できます。上のボタンで各ページへ直接移動できます。",
				navGroupSearch: "検索",
				navGroupObs: "観測・分析",
				navConfig: "検索設定",
				navOverview: "概要",
				navRecords: "検索履歴",
				configIntro: "「検索方式 → プロトコル → ベンダー」で検索バックエンドを選択します。空欄の項目は既定値が使われ、保存後すぐに反映されます（再起動不要）。",
				overviewIntro: "検索の成功率・レイテンシ・ソース品質・推移を確認できます。ランキングの行をクリックすると該当レコードを表示します。",
				recordsIntro: "ステータス・エラーコード・検索語で絞り込み、行をクリックすると回答本文とソース詳細を表示します。",
				dataIntro: "ローカル観測 DB の使用状況の確認、旧セッションからの履歴インポート、エクスポート、観測データの完全消去を行います。",
				activeSource: "現在有効なソース",
				keyConfiguredShort: "キー設定済み",
				keyMissingShort: "キー未設定",
				shapeInProtocolDesc: "モデルへの会話リクエストに検索ツールを付与し、モデルが判断して検索しながら回答します。",
				shapeStandaloneDesc: "独立した検索 API を直接呼び出し、構造化されたソースと要約を返します（モデル対話を経由しません）。",
				activeBadge: "使用中",
				savedTargetBadge: "保存済み",
				docsLink: "API ドキュメント",
				basicSection: "基本パラメータ",
				basicSectionDesc: "エンドポイント・モデル・結果件数などの基本設定です。空欄なら公式既定値を使います。",
				credentialSection: "認証情報と API キー",
				credentialSectionDesc: "資格情報参照名からキーを解決するか、新しい API キーを貼り付けて資格情報ストアに保存します（設定ファイルには書き込みません）。",
				refChainLabel: "有効な参照チェーン",
				toggleKeyVisibility: "キーの表示／非表示",
				testUsesNewKey: "テストには入力した新しいキーを使用します（未保存）",
				advancedDesc: "検索ツール名・ドメインフィルター・期間指定・要約文字数・推論パラメータ・レスポンスマッピングなどの詳細設定。",
				advancedCount: "{count} 項目",
				advancedConfigured: "{count} 件設定済み",
				browsingOther: "別の組み合わせを閲覧中です（まだ適用されていません）。現在有効なのは「{active}」です。切り替えるには保存してください。",
				backToActive: "現在有効な設定へ戻る",
				allSaved: "保存済み",
				saveSuccess: "保存しました（即時反映）",
				fixInvalidBeforeSave: "赤枠の無効な項目を修正してください",
				openObsShortcut: "観測を見る",
				qualityMetricsTitle: "ソースと回答の品質",
				metricTargetsSub: "{count} 個の target を使用",
				metricSuccessSub: "{ok}/{total} 回成功",
				metricSourcesSub: "平均ソース数 / 回",
				clickRowHint: "行をクリックして記録を表示",
				noErrorsTitle: "失敗はありません",
				noErrorsHint: "選択した条件内の検索はすべて成功しています。",
				clearSearch: "検索語をクリア",
				obsTotalCount: "全 {count} 件",
				obsAnswerTitle: "回答本文",
				obsExportTitle: "観測データのエクスポート",
				obsExportDesc: "現在の期間・target・テスト接続の含否条件に一致するすべてのレコードを、ページ分割に関係なく書き出します。",
				obsError: "リクエストに失敗しました",
				obsRetry: "再試行"
			},
			es: {
				description: "Búsqueda web multiprotocolo: integrada en el protocolo (Chat Completions / Responses / Anthropic Messages) y búsqueda independiente, según el proveedor.",
				loading: "Leyendo la configuración…",
				loadFailed: "No se pudo leer la configuración; reintente cuando el servicio del plugin esté disponible.",
				unsaved: "Sin guardar",
				save: "Guardar",
				saving: "Guardando…",
				discard: "Descartar cambios",
				shape: "Tipo de búsqueda",
				shapeInProtocol: "Búsqueda en el protocolo",
				shapeStandalone: "Búsqueda independiente",
				protocol: "Protocolo",
				vendor: "Proveedor",
				advanced: "Opciones avanzadas",
				fieldPlaceholder: "Vacío usa el valor predeterminado",
				unsupported: "No compatible",
				full: "Completo",
				degraded: "Degradado",
				custom: "Personalizado",
				unsupportedVendors: "Combinaciones no conectadas en esta compilación (el proveedor puede funcionar con otro protocolo)",
				customNotice: "Los puntos de conexión personalizados son responsabilidad suya; pruebe tras guardar.",
				fillFromTemplate: "Rellenar desde una plantilla (solo referencia)",
				templateFillHint: "Elegir una plantilla solo rellena los campos siguientes; la plantilla no se guarda y el selector se restablece tras usarla.",
				templatePlaceholder: "Elegir una plantilla…",
				templateUsed: "Última usada: {name}",
				templateOverwrite: "«{name}» sobrescribirá la configuración actual (incluidos los valores guardados)",
				templateApply: "Aplicar plantilla",
				templateCancel: "Cancelar",
				resetToSaved: "Restablecer a la configuración guardada",
				test: "Probar conexión",
				testing: "Probando…",
				testOk: "Conexión correcta",
				testFailed: "Prueba fallida",
				testSources: "fuentes",
				testDegraded: "degradada",
				testNoSourcesByDesign: "esta combinación no devuelve fuentes",
				testNoSourcesPartial: "sin fuentes: puede que la búsqueda no se ejecutara o que no hubiera páginas citables",
				testNoSourcesFull: "no se devolvieron fuentes; revise el nombre de la herramienta y el punto de conexión",
				modelLockedHint: "Esta combinación solo admite este modelo; no se puede cambiar.",
				apiKey: "Clave de API",
				apiKeyHint: "Se guarda solo mediante el servicio de credenciales (~/.dsh/.credentials.yaml), nunca en el archivo de configuración. Déjelo vacío para mantener la clave actual.",
				apiKeySet: "Clave configurada",
				apiKeyUnset: "Sin clave",
				apiKeyByReference: "Depende de la referencia de credencial",
				invalidPositive: "Introduzca un entero positivo o déjelo vacío para el valor predeterminado.",
				invalidRange: "Introduzca un entero de 1 a {max}, o déjelo vacío para el valor predeterminado.",
				invalidRefName: "Introduzca un nombre de referencia de credencial válido (letra o guion bajo al inicio; solo letras, dígitos y guiones bajos).",
				invalidJson: "Introduzca un objeto JSON o déjelo vacío para omitirlo.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Búsqueda independiente",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Personalizado",
				opt_thinking_default: "default (seguir el modelo)",
				opt_thinking_disabled: "disabled (pensamiento desactivado, más rápido)",
				opt_effort_empty: "no se envía (seguir el modelo)",
				opt_effort_low: "low (bajo)",
				opt_effort_medium: "medium (medio)",
				opt_effort_high: "high (alto)",
				opt_effort_xhigh: "xhigh (muy alto)",
				opt_effort_max: "max (máximo)",
				opt_searchEngine_search_std: "search_std (Zhipu básico)",
				opt_searchEngine_search_pro: "search_pro (Zhipu avanzado)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "Sin límite",
				opt_searchRecencyFilter_oneDay: "Último día",
				opt_searchRecencyFilter_oneWeek: "Última semana",
				opt_searchRecencyFilter_oneMonth: "Último mes",
				opt_searchRecencyFilter_oneYear: "Último año",
				opt_contentSize_medium: "medium (resumen)",
				opt_contentSize_high: "high (detallado)",
				opt_searchStrategy_turbo: "turbo (la más rápida)",
				opt_searchStrategy_max: "max (profunda)",
				opt_searchStrategy_agent: "agent (agente)",
				opt_searchStrategy_agent_max: "agent_max (agente + profunda)",
				opt_freshness_empty: "no se envía",
				opt_freshness_noLimit: "Sin límite",
				opt_freshness_oneDay: "Último día",
				opt_freshness_oneWeek: "Última semana",
				opt_freshness_oneMonth: "Último mes",
				opt_freshness_oneYear: "Último año",
				opt_searchContextSize_low: "low (poco)",
				opt_searchContextSize_medium: "medium (equilibrado)",
				opt_searchContextSize_high: "high (más)",
				opt_externalWebAccess_empty: "seguir el predeterminado del endpoint (activado)",
				opt_externalWebAccess_true: "true (web en vivo)",
				opt_externalWebAccess_false: "false (solo caché/índice)",
				opt_returnTokenBudget_empty: "no se envía",
				opt_returnTokenBudget_default: "default (presupuesto estándar)",
				opt_returnTokenBudget_unlimited: "unlimited (sin límite)",
				opt_responseInclusion_empty: "predeterminado (full)",
				opt_responseInclusion_full: "full (devolver todos los bloques)",
				opt_responseInclusion_excluded: "excluded (omitir bloques ya consumidos)",
				hint_baseURL: "Prefijo del punto de conexión: oficial o una pasarela propia. Vacío usa el valor predeterminado de la combinación; las rutas del protocolo las añade el plugin, así que no repita /responses aquí.",
				hint_apiKeyEnv: "Referencia de credencial: el nombre de la clave en el servicio de credenciales o en el entorno. Vacío usa la cadena predeterminada de la combinación (p. ej., ZAI_CODING_CN_API_KEY y luego ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Tiempo límite local de una búsqueda. Al agotarse se registra como WEB_PROVIDER_TIMEOUT en lugar de esperar al presupuesto de la herramienta; vacío usa 25000 y la prueba de conexión 60000.",
				hint_model: "Nombre del modelo; debe existir en este punto de conexión y admitir búsqueda integrada. Vacío usa el predeterminado de la combinación; un modelo sin búsqueda nunca buscará.",
				hint_maxOutputTokens: "Límite de salida de un turno de búsqueda (razonamiento + herramientas + respuesta). Es un techo, no una reserva; un valor demasiado bajo trunca el turno y recorta rondas de búsqueda.",
				hint_toolType: "Nombre de la herramienta de búsqueda declarada en tools[]. El predeterminado depende del proveedor; elija una grafía conocida de la lista o escriba una específica de la pasarela. Un nombre erróneo implica que no aparezca ningún bloque de búsqueda.",
				hint_includeSources: "Solicitar la lista completa de fuentes (include). En los endpoints oficiales de OpenAI el campo es solo «include»; sin él solo quedan anotaciones de cita. Desactívelo en pasarelas que lo rechacen.",
				hint_reasoningEffort: "Nivel de razonamiento (reasoning.effort). El conjunto varía por modelo; un nivel no admitido devuelve 400 y el plugin reintenta sin él. Vacío no envía nada.",
				hint_searchContextSize: "Cuánto contexto de búsqueda llega al modelo: low ahorra tokens, medium equilibra, high es más completo. Afecta a la latencia y el coste, no al número de fuentes.",
				hint_allowedDomains: "Solo resultados de estos dominios, separados por comas, sin esquema. OpenAI admite hasta 100; es mutuamente excluyente con blockedDomains (Anthropic devuelve 400; el plugin envía allowed primero).",
				hint_blockedDomains: "Bloquear estos dominios, separados por comas, sin esquema. Mutuamente excluyente con allowedDomains; la compatibilidad varía y las pasarelas no compatibles lo ignoran.",
				hint_excludedDomains: "Excluir estos dominios (OpenRouter). Algunos motores lo tratan como excluyente con allowedDomains: Exa admite ambos, otros pueden devolver 400.",
				hint_userLocation: "Código de país de dos letras (p. ej., US) para sesgo geográfico. Algunos endpoints lo admiten y otros lo ignoran; Anthropic también acepta ciudad/zona horaria, aquí solo se expone el país.",
				hint_maxUses: "Máximo de llamadas a la herramienta de búsqueda por solicitud. Al alcanzarlo, el endpoint devuelve un error en lugar de buscar, lo que limita coste y latencia.",
				hint_thinking: "default sigue al modelo; disabled desactiva el pensamiento (más rápido y barato). Algunos modelos siempre piensan y devuelven 400 con disabled; el plugin reintenta sin el interruptor.",
				hint_effort: "Nivel de output_config.effort de Anthropic. Los niveles admitidos varían por modelo; si se rechaza, se reintenta sin él. Vacío no envía nada.",
				hint_searchEngine: "Motor de búsqueda de Zhipu; precio y capacidad difieren: std básico, pro avanzado, sogou y quark tienen sus propias cuotas y límites.",
				hint_searchEngineCustom: "El valor del motor lo define la pasarela. Se listan grafías habituales (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, searxng / google / bing propios); escriba cualquier otro valor. En la plantilla de Zhipu, un valor vacío envía search_std (la API lo exige); las demás plantillas no usan este parámetro.",
				hint_count: "Número de resultados: 1-50 para Zhipu y DeepSeek, 1-20 para Kimi (los valores superiores se recortan). Un maxResults de la solicitud tiene prioridad; el valor configurado solo se aplica si la solicitud lo omite. Es independiente del número de entradas del resumen.",
				hint_searchRecencyFilter: "Solo páginas publicadas en esta ventana. Las ventanas más estrechas reducen la cobertura pero mejoran las consultas sensibles a la actualidad.",
				hint_contentSize: "Tamaño del fragmento: medium ahorra tokens, high devuelve más detalle a mayor precio.",
				hint_searchDomainFilter: "Restringir los dominios de origen, separados por comas, sin esquema. Vacío significa sin restricción; los motores no compatibles lo ignoran.",
				hint_requireSearch: "Rechazar la respuesta sin resultados de búsqueda, manteniendo el fundamento. Desactivado por defecto; activado, un conjunto vacío falla en lugar de responder con el conocimiento del modelo.",
				hint_searchPrompt: "Prompt de fusión de resultados que controla cómo se integra el contenido de búsqueda. Vacío usa el predeterminado oficial.",
				hint_searchStrategy: "Estrategia de búsqueda de Qwen: turbo la más rápida, max la más profunda, agent/agent_max agéntica. Las más profundas son más lentas y caras.",
				hint_forcedSearch: "Forzar una búsqueda aunque el modelo la considere innecesaria. Úselo para solicitudes que deben estar en línea.",
				hint_freshness: "Solo resultados dentro de esta ventana (Qwen). Vacío significa sin restricción; es el equivalente de Qwen a la recencia de Zhipu.",
				hint_assignedSiteList: "Restringir a estos sitios, separados por comas (Qwen). Vacío significa sin restricción; similar al filtro de dominios de Zhipu.",
				hint_searchExtension: "Parámetro de extensión de búsqueda de Qwen, reenviado tal cual. Vacío lo omite; consulte la documentación de Qwen para los valores admitidos.",
				hint_promptIntervene: "Parámetro de intervención del prompt de Qwen, reenviado tal cual. Vacío lo omite; no lo modifique salvo que conozca su semántica.",
				hint_engine: "Motor de búsqueda de OpenRouter: auto (nativo si existe, si no Exa), native (integrado del proveedor), o exa/firecrawl/parallel/perplexity. Los motores difieren en precio y capacidad.",
				hint_mode: "Modo específico del motor: Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Vacío usa el predeterminado del motor.",
				hint_maxCharacters: "Límite de caracteres por resultado. Tiene prioridad sobre searchContextSize cuando ambos se definen; vacío deja elegir al motor.",
				hint_externalWebAccess: "Si se obtienen páginas en vivo: vacío sigue el predeterminado del endpoint (activado); false usa solo caché/índice, útil para ejecuciones reproducibles o con restricciones de cumplimiento.",
				hint_returnTokenBudget: "Presupuesto de contenido por ejecución de búsqueda: default estándar, unlimited sin límite (más lento y caro). Solo modelos de razonamiento GPT-5+.",
				hint_searchContentTypes: "Tipos de resultado a solicitar, separados por comas: text e image. Incluir image también devuelve resultados de imagen y activa el número y el pie de imagen.",
				hint_imageMaxResults: "Número de resultados de imagen. 0 o vacío desactiva la búsqueda de imágenes; solo se aplica si searchContentTypes incluye image.",
				hint_imageCaption: "Pedir descripciones breves de las imágenes. Ayuda a filtrar y mostrar, con un cuerpo de respuesta algo mayor.",
				hint_responseInclusion: "Cómo aparecen los bloques de búsqueda: full devuelve todo, excluded omite los bloques ya consumidos por la ejecución de código para ahorrar tokens de salida. Solo web_search_20260318+.",
				hint_xSearch: "Parámetros de búsqueda de X/Twitter de OpenRouter y xAI como objeto JSON, p. ej. {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Vacío lo desactiva.",
				hint_maxResults: "Resultados por búsqueda (OpenRouter 1-25, algunos motores 1-20). Combine con maxTotalResults para acotar coste y contexto.",
				hint_maxTotalResults: "Límite acumulado de resultados en todas las búsquedas de una solicitud. Al alcanzarlo, el endpoint indica al modelo que deje de buscar.",
				hint_includeContent: "Devolver también el contenido de la página. Aumenta mucho el tamaño de la respuesta y el uso de tokens; déjelo desactivado si bastan títulos y fragmentos. En la plantilla de Zhipu fija content_size en high; desactívelo para controlar la longitud del fragmento.",
				hint_digestEntries: "Cuántos resultados incluye el resumen de contenido (1-20). Solo moldea el texto del resumen; no recorta las fuentes. Vacío usa 8.",
				hint_digestSnippetChars: "Caracteres máximos por entrada del resumen (1-2000); los fragmentos más largos se truncan. Vacío usa 200.",
				hint_timeoutSeconds: "Tiempo de espera de la solicitud en segundos (Kimi 1-60). Un tiempo agotado hace fallar la búsqueda; auméntelo para consultas largas.",
				hint_oriQuestion: "Adjuntar el mensaje del usuario que originó esta búsqueda (espacios colapsados, cortado a 128 caracteres) para que DeepSeek ordene por intención. Se omite fuera de una sesión o sin mensaje de usuario; solo plantillas de DeepSeek.",
				hint_localization: "IP de localización para el ranking geográfico. Solo se envía una IPv4/IPv6 válida; los valores vacíos o mal formados se omiten.",
				hint_path: "Ruta de la solicitud relativa a baseURL. Obligatoria para pasarelas personalizadas; fijada por el protocolo en los destinos integrados.",
				hint_queryField: "Nombre del campo de consulta en el cuerpo de la solicitud. Vacío usa el predeterminado de la plantilla (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Nombre del campo de cantidad en el cuerpo de la solicitud. Vacío usa el predeterminado de la plantilla (count para Zhipu/DeepSeek, limit para Kimi).",
				hint_resultsPath: "Ruta con puntos al arreglo de resultados, p. ej. data.items. Vacío usa el predeterminado de la plantilla (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Nombre del campo URL de cada resultado. Vacío usa el predeterminado de la plantilla (link para Zhipu, url en los demás).",
				hint_titleField: "Nombre del campo de título de cada resultado. Vacío usa el predeterminado de la plantilla (title).",
				hint_snippetField: "Nombre del campo de fragmento de cada resultado. Vacío usa el predeterminado de la plantilla (content para Zhipu, snippet en los demás).",
				hint_dateField: "Nombre del campo de fecha de cada resultado. Vacío significa que no se analizan fechas; defínalo solo si la respuesta las incluye.",
				hint_contentField: "Nombre del campo de cuerpo largo de cada resultado. El cuerpo pasa a ser el resumen de la fuente (máximo 2000 caracteres, omitido si coincide con snippet) y respalda el digest de content cuando snippet está vacío; vacío = usa el campo summary.",
				field_baseURL: "Punto de conexión",
				field_apiKeyEnv: "Referencia de credencial",
				field_requestTimeoutMs: "Tiempo de espera (ms)",
				field_model: "Modelo",
				field_maxOutputTokens: "Límite de salida",
				field_count: "Número de resultados",
				field_maxUses: "Máximo de búsquedas",
				field_searchEngine: "Motor de búsqueda",
				field_searchRecencyFilter: "Antigüedad",
				field_contentSize: "Tamaño del fragmento",
				field_searchDomainFilter: "Filtro de dominios",
				field_requireSearch: "Exigir búsqueda",
				field_searchPrompt: "Prompt de búsqueda",
				field_reasoningEffort: "Intensidad de razonamiento",
				field_thinking: "Modo de pensamiento",
				field_effort: "Nivel de esfuerzo",
				field_includeSources: "Solicitar fuentes completas",
				field_includeContent: "Incluir contenido",
				field_digestEntries: "Entradas del resumen",
				field_digestSnippetChars: "Caracteres por entrada",
				field_timeoutSeconds: "Tiempo de espera (s)",
				field_oriQuestion: "Pregunta original",
				field_localization: "IP de localización",
				field_path: "Ruta de la solicitud",
				field_template: "Plantilla compatible",
				field_toolType: "Nombre de la herramienta",
				field_queryField: "Campo de consulta",
				field_countField: "Campo de cantidad",
				field_resultsPath: "Ruta de resultados",
				field_urlField: "Campo URL",
				field_titleField: "Campo de título",
				field_snippetField: "Campo de fragmento",
				field_dateField: "Campo de fecha",
				field_contentField: "Campo de contenido",
				field_searchContextSize: "Tamaño del contexto de búsqueda",
				field_allowedDomains: "Dominios permitidos",
				field_blockedDomains: "Dominios bloqueados",
				field_excludedDomains: "Dominios excluidos",
				field_userLocation: "Ubicación del usuario",
				field_engine: "Motor",
				field_mode: "Modo del motor",
				field_maxCharacters: "Máx. caracteres por resultado",
				field_externalWebAccess: "Acceso web en vivo",
				field_returnTokenBudget: "Presupuesto de tokens de retorno",
				field_searchContentTypes: "Tipos de contenido de búsqueda",
				field_imageMaxResults: "Máx. resultados de imagen",
				field_imageCaption: "Pies de imagen",
				field_responseInclusion: "Inclusión en la respuesta",
				field_xSearch: "Búsqueda en X (JSON)",
				field_maxResults: "Máx. resultados",
				field_maxTotalResults: "Máx. resultados totales",
				field_searchStrategy: "Estrategia de búsqueda",
				field_forcedSearch: "Forzar búsqueda",
				field_freshness: "Actualidad",
				field_assignedSiteList: "Sitios asignados",
				field_searchExtension: "Extensión de búsqueda",
				field_promptIntervene: "Intervención del prompt",
				tabNav: "Navegación del plugin",
				tabConfig: "Configuración",
				tabObservability: "Observación",
				obsOverview: "Resumen",
				obsRecords: "Registros",
				obsRange: "Intervalo",
				obsRange_all: "Todo",
				obsTargetFilter: "Destino",
				obsAllTargets: "Todos los destinos",
				obsIncludeTests: "Incluir pruebas de conexión",
				obsRefresh: "Actualizar",
				obsRefreshing: "Actualizando…",
				obsExportJsonl: "Exportar JSONL",
				obsExportCsv: "Exportar CSV",
				obsMetricCount: "Búsquedas",
				obsMetricSuccess: "Tasa de éxito",
				obsMetricP95: "Latencia P95",
				obsMetricSources: "Fuentes medias",
				obsMetricSummary: "Cobertura de resúmenes",
				obsMetricEmptySource: "Sin fuentes",
				obsMetricEmptyAnswer: "Respuesta vacía",
				obsMetricTruncated: "Truncado",
				obsMetricTimeout: "Tasa de tiempo agotado",
				obsTrendErrors: "Errores",
				obsTargetRanking: "Ranking por destino",
				obsEmpty: "Aún no hay búsquedas",
				obsEmptyHint: "Ejecuta una prueba de conexión con la configuración actual o espera a la próxima búsqueda real.",
				obsEmptyFiltered: "Ningún registro coincide con estos filtros",
				obsEmptyFilteredHint: "Ajusta el intervalo, el destino o el estado e inténtalo de nuevo.",
				obsClearFilters: "Borrar filtros",
				obsNoData: "Sin datos",
				obsTableTime: "Hora",
				obsTableTarget: "Destino",
				obsTableQuery: "Consulta",
				obsTableDuration: "Duración",
				obsTableSources: "Fuentes",
				obsTableSummary: "Resúmenes",
				obsTableStatus: "Estado",
				obsTableErrors: "Errores",
				obsStatusOk: "Correcto",
				obsStatusFail: "Fallido",
				obsFilterStatus: "Estado",
				obsAllStatuses: "Todos los estados",
				obsFilterQuery: "Consulta",
				obsFilterQueryHint: "Filtra por consulta; Enter para aplicar",
				obsLoadMore: "Cargar más",
				obsLoadingMore: "Cargando…",
				obsDetailsError: "Error",
				obsDetailsSources: "Fuentes",
				obsDetailsKind: "Tipo",
				obsDetailsAnswer: "Caracteres de respuesta",
				obsDetailsRecordId: "ID del registro",
				obsDetailsSession: "Sesión",
				obsSourceSummary: "Resumen",
				obsSourceSnippet: "Fragmento",
				obsSourceNoTitle: "Sin título",
				obsSourceNoHost: "Sin host",
				obsCopyJson: "Copiar JSON",
				obsCopied: "Copiado",
				obsCopyFailed: "No se pudo copiar",
				obsDataManagement: "Gestión de datos",
				obsClearHint: "Borrar elimina todos los registros de observación y no se puede deshacer. Escribe DELETE para confirmar.",
				obsClearPlaceholder: "Escribe DELETE",
				obsClear: "Borrar datos de observación",
				obsClearing: "Borrando…",
				obsCleared: "Se borraron {count} registros",
				obsRecordsCaption: "Registros de búsqueda",
				obsTrend: "Tendencia",
				obsTrendSuccess: "Tasa de éxito",
				obsTrendP95: "Latencia P95",
				obsTrendAria: "En {buckets} intervalos, tasa de éxito {min}–{max}",
				obsApplyFilters: "Aplicar",
				obsDetailsQuery: "Consulta",
				obsAnswerEmpty: "Este registro no tiene texto de respuesta",
				obsRange_today: "Hoy",
				obsRange_week: "Esta semana",
				obsRange_month: "Este mes",
				obsRange_quarter: "Este trimestre",
				obsRange_year: "Este año",
				obsImport: "Importar historial de búsquedas",
				obsImportHint: "Recorre los registros de sesión locales para recuperar búsquedas web_search de versiones anteriores; repetir solo añade las nuevas.",
				obsImporting: "Importando…",
				obsImportProgress: "Importando {done}/{total}",
				obsStorage: "Estado de la base",
				obsStorageSize: "Tamaño de la base",
				obsStorageRows: "Registros",
				obsStorageSources: "Filas de fuentes",
				obsStorageRange: "Rango de registros",
				obsHostRanking: "Dominios de fuentes",
				obsHostDomain: "Dominio",
				obsHostSources: "Fuentes",
				obsErrorRanking: "Distribución de errores",
				obsErrorCode: "Código de error",
				obsErrorCount: "Veces",
				obsErrorLastMessage: "Último mensaje",
				obsAllErrorCodes: "Todos los códigos",
				obsErrorFilter: "Código de error",
				obsImportDone: "{sessions} sesiones escaneadas, {imported} importadas (destino identificado en {identified}), {updated} actualizadas, ya existentes {skipped}, fuera de rango {filtered}",
				obsImportSqlite: "No se encontraron registros de sesión JSONL: este perfil guarda las sesiones en SQLite (sessions.sqlite) y la importación histórica solo lee registros JSONL.",
				obsRange_24h: "24 horas",
				obsRange_7d: "7 días",
				obsRange_30d: "30 días",
				obsRangeSince: "Desde {date}",
				obsCalendarPrev: "Mes anterior",
				obsCalendarNext: "Mes siguiente",
				obsRangeUntilNow: "Hasta ahora",
				obsRangePickEnd: "Elige una fecha final",
				obsPrevPage: "Página anterior",
				obsNextPage: "Página siguiente",
				obsPageNumber: "Página {page}",
				obsPageSize: "{size} por página",
				obsPageJump: "Ir a",
				obsPageUnit: "página",
				obsPageSizeLabel: "Filas por página",
				obsImportRange: "Rango de importación",
				obsHistoricalTarget: "Historial",
				sidebarTitle: "Búsqueda web",
				cardSummary: "Búsqueda web multiprotocolo: configura proveedores y claves y consulta la observabilidad (espacio completo en la barra lateral, Búsqueda web).",
				cardEntryTitle: "Configuración y observabilidad de búsqueda web",
				cardEntryDesc: "Los ajustes y la observabilidad se han movido al panel dedicado «Búsqueda web» de la barra lateral izquierda: más espacio, tarjetas de proveedor más claras y analíticas en vivo.",
				cardOpenConfig: "Abrir ajustes",
				cardOpenObs: "Abrir observabilidad",
				cardPinHint: "La entrada de la barra lateral está fijada por defecto; si aparece en «Más», puedes volver a fijarla desde ese menú. Los botones de arriba abren cada página directamente.",
				navGroupSearch: "Búsqueda",
				navGroupObs: "Observabilidad",
				navConfig: "Ajustes de búsqueda",
				navOverview: "Resumen",
				navRecords: "Registros",
				configIntro: "Elige el backend por forma de búsqueda, protocolo y proveedor. Los campos vacíos usan valores predeterminados y los cambios se aplican al guardar, sin reiniciar.",
				overviewIntro: "Tasa de éxito, latencia, calidad de fuentes y tendencias. Haz clic en una fila del ranking para ver los registros correspondientes.",
				recordsIntro: "Filtra búsquedas por estado, código de error o término. Expande cualquier fila para ver la respuesta y las fuentes.",
				dataIntro: "Consulta el uso del almacenamiento local, importa búsquedas históricas desde sesiones, exporta datos o borra las observaciones.",
				activeSource: "Fuente activa",
				keyConfiguredShort: "Clave configurada",
				keyMissingShort: "Sin clave",
				shapeInProtocolDesc: "Adjunta una herramienta de búsqueda a las peticiones del modelo para que decida cuándo buscar mientras responde.",
				shapeStandaloneDesc: "Llama directamente a una API de búsqueda independiente para obtener fuentes estructuradas, sin pasar por el modelo.",
				activeBadge: "En uso",
				savedTargetBadge: "Configurado",
				docsLink: "Documentación",
				basicSection: "Parámetros básicos",
				basicSectionDesc: "Endpoint, modelo y número de resultados. Deja en blanco para usar el valor oficial.",
				credentialSection: "Credenciales y clave API",
				credentialSectionDesc: "Resuelve claves mediante referencias de credenciales (servicio de credenciales / variables de entorno) o pega una nueva clave para guardarla en el almacén seguro, nunca en el archivo de configuración.",
				refChainLabel: "Cadena de credenciales",
				toggleKeyVisibility: "Mostrar / ocultar clave",
				testUsesNewKey: "La prueba usa la nueva clave escrita (aún sin guardar)",
				advancedDesc: "Nombre de herramienta, filtros de dominio, frescura, longitud de resumen, razonamiento y mapeo de respuesta para ajuste fino.",
				advancedCount: "{count} campos",
				advancedConfigured: "{count} definidos",
				browsingOther: "Estás viendo otra combinación; aún no está activa. El backend activo es «{active}». Guarda para cambiar a esta.",
				backToActive: "Volver a la activa",
				allSaved: "Todo guardado",
				saveSuccess: "Guardado y activo",
				fixInvalidBeforeSave: "Corrige los campos marcados antes de guardar",
				openObsShortcut: "Ver observabilidad",
				qualityMetricsTitle: "Calidad de fuentes y respuestas",
				metricTargetsSub: "{count} targets distintos",
				metricSuccessSub: "{ok}/{total} exitosas",
				metricSourcesSub: "Fuentes medias por llamada",
				clickRowHint: "Clic en una fila para ver registros",
				noErrorsTitle: "Sin fallos registrados",
				noErrorsHint: "Todas las búsquedas del filtro actual se completaron con éxito.",
				clearSearch: "Limpiar búsqueda",
				obsTotalCount: "{count} registros",
				obsAnswerTitle: "Texto de la respuesta",
				obsExportTitle: "Exportar observaciones",
				obsExportDesc: "Exporta todos los registros que coinciden con el rango, target e inclusión de pruebas actuales, sin límite de paginación.",
				obsError: "Error en la solicitud",
				obsRetry: "Reintentar"
			},
			fr: {
				description: "Recherche web multiprotocole : intégrée au protocole (Chat Completions / Responses / Anthropic Messages) et recherche autonome, selon le fournisseur.",
				loading: "Lecture de la configuration…",
				loadFailed: "La configuration n'a pas pu être lue ; réessayez lorsque le service du plugin est disponible.",
				unsaved: "Non enregistré",
				save: "Enregistrer",
				saving: "Enregistrement…",
				discard: "Annuler les modifications",
				shape: "Type de recherche",
				shapeInProtocol: "Recherche intégrée au protocole",
				shapeStandalone: "Recherche autonome",
				protocol: "Protocole",
				vendor: "Fournisseur",
				advanced: "Options avancées",
				fieldPlaceholder: "Vide = valeur par défaut",
				unsupported: "Non pris en charge",
				full: "Complet",
				degraded: "Dégradé",
				custom: "Personnalisé",
				unsupportedVendors: "Combinaisons non raccordées dans cette version (le fournisseur peut fonctionner avec un autre protocole)",
				customNotice: "Les points de terminaison personnalisés relèvent de votre responsabilité ; testez après l'enregistrement.",
				fillFromTemplate: "Préremplir depuis un gabarit (indicatif)",
				templateFillHint: "Choisir un gabarit ne remplit que les champs ci-dessous ; le gabarit n'est pas enregistré et le sélecteur se réinitialise après usage.",
				templatePlaceholder: "Choisir un gabarit…",
				templateUsed: "Dernier utilisé : {name}",
				templateOverwrite: "« {name} » écrasera la configuration actuelle (y compris les valeurs enregistrées)",
				templateApply: "Appliquer le gabarit",
				templateCancel: "Annuler",
				resetToSaved: "Revenir à la configuration enregistrée",
				test: "Tester la connexion",
				testing: "Test en cours…",
				testOk: "Connexion réussie",
				testFailed: "Échec du test",
				testSources: "sources",
				testDegraded: "dégradée",
				testNoSourcesByDesign: "cette combinaison ne renvoie aucune source",
				testNoSourcesPartial: "aucune source : la recherche n'a peut-être pas été exécutée, ou aucune page citable n'était disponible",
				testNoSourcesFull: "aucune source renvoyée ; vérifiez le nom de l'outil et le point de terminaison",
				modelLockedHint: "Cette combinaison ne prend en charge que ce modèle ; il n'est pas modifiable.",
				apiKey: "Clé d'API",
				apiKeyHint: "Stockée en écriture seule via le service d'identifiants (~/.dsh/.credentials.yaml), jamais dans le fichier de configuration. Laissez vide pour conserver la clé actuelle.",
				apiKeySet: "Clé configurée",
				apiKeyUnset: "Aucune clé",
				apiKeyByReference: "Dépend de la référence d'identifiant",
				invalidPositive: "Saisissez un entier positif, ou laissez vide pour la valeur par défaut.",
				invalidRange: "Saisissez un entier de 1 à {max}, ou laissez vide pour la valeur par défaut.",
				invalidRefName: "Saisissez un nom de référence d'identifiant valide (lettre ou tiret bas au début ; lettres, chiffres et tirets bas uniquement).",
				invalidJson: "Saisissez un objet JSON, ou laissez vide pour l'omettre.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Recherche autonome",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Personnalisé",
				opt_thinking_default: "default (suivre le modèle)",
				opt_thinking_disabled: "disabled (réflexion désactivée, plus rapide)",
				opt_effort_empty: "non envoyé (suivre le modèle)",
				opt_effort_low: "low (faible)",
				opt_effort_medium: "medium (moyen)",
				opt_effort_high: "high (élevé)",
				opt_effort_xhigh: "xhigh (très élevé)",
				opt_effort_max: "max (maximum)",
				opt_searchEngine_search_std: "search_std (Zhipu basique)",
				opt_searchEngine_search_pro: "search_pro (Zhipu avancé)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "Sans limite",
				opt_searchRecencyFilter_oneDay: "Dernier jour",
				opt_searchRecencyFilter_oneWeek: "Dernière semaine",
				opt_searchRecencyFilter_oneMonth: "Dernier mois",
				opt_searchRecencyFilter_oneYear: "Dernière année",
				opt_contentSize_medium: "medium (résumé)",
				opt_contentSize_high: "high (détaillé)",
				opt_searchStrategy_turbo: "turbo (le plus rapide)",
				opt_searchStrategy_max: "max (profond)",
				opt_searchStrategy_agent: "agent (agentique)",
				opt_searchStrategy_agent_max: "agent_max (agentique + profond)",
				opt_freshness_empty: "non envoyé",
				opt_freshness_noLimit: "Sans limite",
				opt_freshness_oneDay: "Dernier jour",
				opt_freshness_oneWeek: "Dernière semaine",
				opt_freshness_oneMonth: "Dernier mois",
				opt_freshness_oneYear: "Dernière année",
				opt_searchContextSize_low: "low (peu)",
				opt_searchContextSize_medium: "medium (équilibré)",
				opt_searchContextSize_high: "high (plus)",
				opt_externalWebAccess_empty: "suivre le défaut du point de terminaison (activé)",
				opt_externalWebAccess_true: "true (web en direct)",
				opt_externalWebAccess_false: "false (cache/index uniquement)",
				opt_returnTokenBudget_empty: "non envoyé",
				opt_returnTokenBudget_default: "default (budget standard)",
				opt_returnTokenBudget_unlimited: "unlimited (sans plafond)",
				opt_responseInclusion_empty: "par défaut (full)",
				opt_responseInclusion_full: "full (renvoyer tous les blocs)",
				opt_responseInclusion_excluded: "excluded (omettre les blocs déjà consommés)",
				hint_baseURL: "Préfixe du point de terminaison : officiel ou passerelle auto-hébergée. Vide = valeur par défaut de la combinaison ; les chemins de protocole sont ajoutés par le plugin, n'ajoutez donc pas /responses ici.",
				hint_apiKeyEnv: "Référence d'identifiant : nom de la clé dans le service d'identifiants ou l'environnement. Vide = chaîne par défaut de la combinaison (p. ex. ZAI_CODING_CN_API_KEY puis ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Délai local d'une recherche. Son expiration est enregistrée comme WEB_PROVIDER_TIMEOUT au lieu d'attendre le budget de l'outil ; vide utilise 25000, le test de connexion 60000.",
				hint_model: "Nom du modèle ; il doit exister sur ce point de terminaison et prendre en charge la recherche intégrée. Vide = valeur par défaut ; un modèle sans recherche ne recherchera jamais.",
				hint_maxOutputTokens: "Plafond de sortie d'un tour de recherche (raisonnement + outils + réponse). C'est un plafond, pas une réservation ; une valeur trop faible tronque le tour et coupe des tours de recherche.",
				hint_toolType: "Nom de l'outil de recherche déclaré dans tools[]. La valeur par défaut dépend du fournisseur ; choisissez une orthographe connue dans la liste ou saisissez un nom propre à la passerelle. Un nom erroné empêche tout bloc de recherche.",
				hint_includeSources: "Demander la liste complète des sources (include). Sur les points de terminaison officiels OpenAI, le champ est réservé à include ; sans lui, seules les annotations de citation subsistent. Désactivez-le pour les passerelles qui le rejettent.",
				hint_reasoningEffort: "Niveau de raisonnement (reasoning.effort). L'ensemble dépend du modèle ; un niveau non pris en charge renvoie 400 et le plugin réessaie sans lui. Vide n'envoie rien.",
				hint_searchContextSize: "Quantité de contexte de recherche transmise au modèle : low économise des jetons, medium équilibre, high est plus complet. Cela influe sur la latence et le coût, pas sur le nombre de sources.",
				hint_allowedDomains: "Uniquement les résultats de ces domaines, séparés par des virgules, sans schéma. OpenAI plafonne à 100 ; incompatible avec blockedDomains (Anthropic renvoie 400 ; le plugin envoie allowed en premier).",
				hint_blockedDomains: "Bloquer ces domaines, séparés par des virgules, sans schéma. Incompatible avec allowedDomains ; la prise en charge varie et les passerelles non compatibles l'ignorent.",
				hint_excludedDomains: "Exclure ces domaines (OpenRouter). Certains moteurs le traitent comme incompatible avec allowedDomains : Exa accepte les deux, d'autres peuvent renvoyer 400.",
				hint_userLocation: "Code pays à deux lettres (p. ex. US) pour le biais géographique. Certains points de terminaison le prennent en charge, d'autres l'ignorent ; Anthropic accepte aussi ville/fuseau horaire, seul le pays est exposé ici.",
				hint_maxUses: "Nombre maximal d'appels à l'outil de recherche par requête. Une fois atteint, le point de terminaison renvoie une erreur au lieu de chercher, ce qui limite coût et latence.",
				hint_thinking: "default suit le modèle ; disabled désactive la réflexion (plus rapide, moins cher). Certains modèles réfléchissent toujours et renvoient 400 pour disabled ; le plugin réessaie sans l'option.",
				hint_effort: "Niveau output_config.effort d'Anthropic. Les niveaux pris en charge varient selon le modèle ; un niveau rejeté est réessayé sans lui. Vide n'envoie rien.",
				hint_searchEngine: "Moteur de recherche Zhipu ; prix et capacités diffèrent : std basique, pro avancé, sogou et quark ont leurs propres quotas et limites.",
				hint_searchEngineCustom: "La valeur du moteur est définie par la passerelle. Les orthographes courantes sont listées (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, searxng / google / bing auto-hébergés) ; saisissez toute autre valeur. Sur le gabarit Zhipu, une valeur vide envoie search_std (l'API l'exige) ; les autres gabarits n'utilisent pas ce paramètre.",
				hint_count: "Nombre de résultats : 1-50 pour Zhipu et DeepSeek, 1-20 pour Kimi (les valeurs supérieures sont écrêtées). Un maxResults fourni par la requête prime ; la valeur configurée ne s'applique que si la requête l'omet. Indépendant du nombre d'entrées du digest.",
				hint_searchRecencyFilter: "Uniquement les pages publiées dans cette fenêtre. Des fenêtres plus étroites réduisent le rappel mais améliorent les requêtes sensibles à l'actualité.",
				hint_contentSize: "Taille de l'extrait : medium économise des jetons, high renvoie plus de détails à un prix plus élevé.",
				hint_searchDomainFilter: "Restreindre les domaines sources, séparés par des virgules, sans schéma. Vide = sans restriction ; les moteurs non compatibles l'ignorent.",
				hint_requireSearch: "Refuser de répondre sans résultats de recherche, en gardant l'ancrage. Désactivé par défaut ; activé, un ensemble vide fait échouer la requête au lieu de répondre depuis les connaissances du modèle.",
				hint_searchPrompt: "Prompt de fusion des résultats contrôlant l'intégration du contenu de recherche. Vide = valeur par défaut officielle.",
				hint_searchStrategy: "Stratégie de recherche Qwen : turbo la plus rapide, max la plus profonde, agent/agent_max agentique. Les plus profondes sont plus lentes et plus chères.",
				hint_forcedSearch: "Forcer une recherche même si le modèle la juge inutile. À utiliser pour les requêtes qui doivent être en ligne.",
				hint_freshness: "Uniquement les résultats dans cette fenêtre (Qwen). Vide = sans restriction ; équivalent Qwen de la récence Zhipu.",
				hint_assignedSiteList: "Restreindre à ces sites, séparés par des virgules (Qwen). Vide = sans restriction ; similaire au filtrage de domaines Zhipu.",
				hint_searchExtension: "Paramètre d'extension de recherche Qwen, transmis tel quel. Vide l'omet ; voir la documentation Qwen pour les valeurs acceptées.",
				hint_promptIntervene: "Paramètre d'intervention de prompt Qwen, transmis tel quel. Vide l'omet ; ne le modifiez pas sans en connaître la sémantique.",
				hint_engine: "Moteur de recherche OpenRouter : auto (natif si disponible, sinon Exa), native (intégré au fournisseur), ou exa/firecrawl/parallel/perplexity. Les moteurs diffèrent en prix et en capacités.",
				hint_mode: "Mode propre au moteur : Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Vide = valeur par défaut du moteur.",
				hint_maxCharacters: "Plafond de caractères par résultat. Il prime sur searchContextSize lorsque les deux sont définis ; vide laisse le moteur choisir.",
				hint_externalWebAccess: "Faut-il récupérer les pages en direct : vide suit le défaut du point de terminaison (activé) ; false utilise uniquement cache/index, utile pour des exécutions reproductibles ou contraintes.",
				hint_returnTokenBudget: "Budget de contenu par exécution de recherche : default standard, unlimited sans plafond (plus lent, plus cher). Modèles de raisonnement GPT-5+ uniquement.",
				hint_searchContentTypes: "Types de résultats demandés, séparés par des virgules : text et image. Inclure image renvoie aussi des résultats d'image et active le nombre et la légende d'images.",
				hint_imageMaxResults: "Nombre de résultats d'image. 0 ou vide désactive la recherche d'images ; appliqué uniquement si searchContentTypes inclut image.",
				hint_imageCaption: "Demander de brèves descriptions des images. Utile pour filtrer et afficher, au prix d'une réponse un peu plus volumineuse.",
				hint_responseInclusion: "Présentation des blocs de recherche : full renvoie tout, excluded omet les blocs déjà consommés par l'exécution de code pour économiser des jetons de sortie. web_search_20260318+ uniquement.",
				hint_xSearch: "Paramètres de recherche X/Twitter d'OpenRouter et xAI sous forme d'objet JSON, p. ex. {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Vide le désactive.",
				hint_maxResults: "Résultats par recherche (OpenRouter 1-25, certains moteurs 1-20). À combiner avec maxTotalResults pour limiter coût et contexte.",
				hint_maxTotalResults: "Plafond cumulé de résultats sur toutes les recherches d'une requête. Une fois atteint, le point de terminaison demande au modèle d'arrêter de chercher.",
				hint_includeContent: "Renvoyer aussi le contenu de la page. Cela augmente fortement la taille de la réponse et l'usage de jetons ; laissez désactivé si titres et extraits suffisent. Sur le gabarit Zhipu, force content_size à high ; désactivez-le pour contrôler vous-même la longueur de l'extrait.",
				hint_digestEntries: "Nombre de résultats inclus dans le digest de contenu (1-20). Cela ne façonne que le texte du digest ; les sources ne sont pas tronquées. Vide = 8.",
				hint_digestSnippetChars: "Caractères maximaux par entrée du digest (1-2000) ; les extraits plus longs sont tronqués. Vide = 200.",
				hint_timeoutSeconds: "Délai d'expiration de la requête en secondes (Kimi 1-60). Un dépassement fait échouer la recherche ; augmentez-le pour les requêtes longues.",
				hint_oriQuestion: "Joindre le message utilisateur à l'origine de cette recherche (espaces réduits, coupé à 128 caractères) pour que DeepSeek classe selon l'intention. Omis hors session ou sans message utilisateur ; gabarits DeepSeek uniquement.",
				hint_localization: "IP de localisation pour le classement géographique. Seule une IPv4/IPv6 valide est envoyée ; les valeurs vides ou mal formées sont omises.",
				hint_path: "Chemin de requête relatif à baseURL. Obligatoire pour les passerelles personnalisées ; fixé par le protocole pour les cibles intégrées.",
				hint_queryField: "Nom du champ de requête dans le corps. Vide = valeur par défaut du gabarit (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Nom du champ de nombre dans le corps. Vide = valeur par défaut du gabarit (count pour Zhipu/DeepSeek, limit pour Kimi).",
				hint_resultsPath: "Chemin pointé vers le tableau de résultats, p. ex. data.items. Vide = valeur par défaut du gabarit (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Nom du champ URL de chaque résultat. Vide = valeur par défaut du gabarit (link pour Zhipu, url ailleurs).",
				hint_titleField: "Nom du champ titre de chaque résultat. Vide = valeur par défaut du gabarit (title).",
				hint_snippetField: "Nom du champ extrait de chaque résultat. Vide = valeur par défaut du gabarit (content pour Zhipu, snippet ailleurs).",
				hint_dateField: "Nom du champ date de chaque résultat. Vide = dates non analysées ; à définir seulement si la réponse en contient.",
				hint_contentField: "Nom du champ corps long de chaque résultat. Le corps devient le résumé de la source (2000 caractères max, omis s'il est identique à snippet) et sert de repli au digest content quand snippet est vide ; vide = repli sur le champ summary.",
				field_baseURL: "Point de terminaison",
				field_apiKeyEnv: "Référence d'identifiant",
				field_requestTimeoutMs: "Délai de la requête (ms)",
				field_model: "Modèle",
				field_maxOutputTokens: "Plafond de sortie",
				field_count: "Nombre de résultats",
				field_maxUses: "Appels de recherche max.",
				field_searchEngine: "Moteur de recherche",
				field_searchRecencyFilter: "Récence",
				field_contentSize: "Taille de l'extrait",
				field_searchDomainFilter: "Filtre de domaines",
				field_requireSearch: "Exiger une recherche",
				field_searchPrompt: "Prompt de recherche",
				field_reasoningEffort: "Intensité de raisonnement",
				field_thinking: "Mode de réflexion",
				field_effort: "Niveau d'effort",
				field_includeSources: "Demander toutes les sources",
				field_includeContent: "Inclure le contenu",
				field_digestEntries: "Entrées du digest",
				field_digestSnippetChars: "Caractères par entrée",
				field_timeoutSeconds: "Délai d'expiration (s)",
				field_oriQuestion: "Question d'origine",
				field_localization: "IP de localisation",
				field_path: "Chemin de requête",
				field_template: "Gabarit compatible",
				field_toolType: "Nom de l'outil de recherche",
				field_queryField: "Champ de requête",
				field_countField: "Champ de nombre",
				field_resultsPath: "Chemin des résultats",
				field_urlField: "Champ URL",
				field_titleField: "Champ titre",
				field_snippetField: "Champ extrait",
				field_dateField: "Champ date",
				field_contentField: "Champ contenu",
				field_searchContextSize: "Taille du contexte de recherche",
				field_allowedDomains: "Domaines autorisés",
				field_blockedDomains: "Domaines bloqués",
				field_excludedDomains: "Domaines exclus",
				field_userLocation: "Localisation de l'utilisateur",
				field_engine: "Moteur",
				field_mode: "Mode du moteur",
				field_maxCharacters: "Caractères max. par résultat",
				field_externalWebAccess: "Accès web en direct",
				field_returnTokenBudget: "Budget de jetons retournés",
				field_searchContentTypes: "Types de contenu de recherche",
				field_imageMaxResults: "Résultats d'image max.",
				field_imageCaption: "Légendes d'images",
				field_responseInclusion: "Inclusion dans la réponse",
				field_xSearch: "Recherche X (JSON)",
				field_maxResults: "Résultats max.",
				field_maxTotalResults: "Résultats totaux max.",
				field_searchStrategy: "Stratégie de recherche",
				field_forcedSearch: "Forcer la recherche",
				field_freshness: "Fraîcheur",
				field_assignedSiteList: "Sites assignés",
				field_searchExtension: "Extension de recherche",
				field_promptIntervene: "Intervention de prompt",
				tabNav: "Navigation du plugin",
				tabConfig: "Configuration",
				tabObservability: "Observabilité",
				obsOverview: "Aperçu",
				obsRecords: "Enregistrements",
				obsRange: "Période",
				obsRange_all: "Tout",
				obsTargetFilter: "Cible",
				obsAllTargets: "Toutes les cibles",
				obsIncludeTests: "Inclure les tests de connexion",
				obsRefresh: "Actualiser",
				obsRefreshing: "Actualisation…",
				obsExportJsonl: "Exporter JSONL",
				obsExportCsv: "Exporter CSV",
				obsMetricCount: "Recherches",
				obsMetricSuccess: "Taux de réussite",
				obsMetricP95: "Latence P95",
				obsMetricSources: "Sources moyennes",
				obsMetricSummary: "Couverture des résumés",
				obsMetricEmptySource: "Sans sources",
				obsMetricEmptyAnswer: "Réponse vide",
				obsMetricTruncated: "Tronqué",
				obsMetricTimeout: "Taux de délai dépassé",
				obsTrendErrors: "Erreurs",
				obsTargetRanking: "Classement par cible",
				obsEmpty: "Aucune recherche pour l'instant",
				obsEmptyHint: "Lancez un test de connexion avec la configuration actuelle ou attendez la prochaine recherche réelle.",
				obsEmptyFiltered: "Aucun enregistrement ne correspond à ces filtres",
				obsEmptyFilteredHint: "Ajustez la période, la cible ou le statut, puis réessayez.",
				obsClearFilters: "Effacer les filtres",
				obsNoData: "Aucune donnée",
				obsTableTime: "Heure",
				obsTableTarget: "Cible",
				obsTableQuery: "Requête",
				obsTableDuration: "Durée",
				obsTableSources: "Sources",
				obsTableSummary: "Résumés",
				obsTableStatus: "Statut",
				obsTableErrors: "Erreurs",
				obsStatusOk: "Réussi",
				obsStatusFail: "Échoué",
				obsFilterStatus: "Statut",
				obsAllStatuses: "Tous les statuts",
				obsFilterQuery: "Requête",
				obsFilterQueryHint: "Filtrer par requête ; Entrée pour appliquer",
				obsLoadMore: "Charger plus",
				obsLoadingMore: "Chargement…",
				obsDetailsError: "Erreur",
				obsDetailsSources: "Sources",
				obsDetailsKind: "Type",
				obsDetailsAnswer: "Caractères de réponse",
				obsDetailsRecordId: "ID d'enregistrement",
				obsDetailsSession: "Session",
				obsSourceSummary: "Résumé",
				obsSourceSnippet: "Extrait",
				obsSourceNoTitle: "Sans titre",
				obsSourceNoHost: "Sans hôte",
				obsCopyJson: "Copier le JSON",
				obsCopied: "Copié",
				obsCopyFailed: "Échec de la copie",
				obsDataManagement: "Gestion des données",
				obsClearHint: "La suppression efface tous les enregistrements d'observation et est irréversible. Saisissez DELETE pour confirmer.",
				obsClearPlaceholder: "Saisissez DELETE",
				obsClear: "Effacer les données d'observation",
				obsClearing: "Suppression…",
				obsCleared: "{count} enregistrements effacés",
				obsRecordsCaption: "Enregistrements de recherche",
				obsTrend: "Tendance",
				obsTrendSuccess: "Taux de réussite",
				obsTrendP95: "Latence P95",
				obsTrendAria: "Sur {buckets} intervalles, taux de réussite {min}–{max}",
				obsApplyFilters: "Appliquer",
				obsDetailsQuery: "Requête",
				obsAnswerEmpty: "Cet enregistrement n'a pas de texte de réponse",
				obsRange_today: "Aujourd'hui",
				obsRange_week: "Cette semaine",
				obsRange_month: "Ce mois",
				obsRange_quarter: "Ce trimestre",
				obsRange_year: "Cette année",
				obsImport: "Importer l'historique de recherche",
				obsImportHint: "Parcourt les journaux de session locaux pour récupérer les recherches web_search des versions précédentes ; relancer n'ajoute que les nouvelles.",
				obsImporting: "Importation…",
				obsImportProgress: "Importation {done}/{total}",
				obsStorage: "État de la base",
				obsStorageSize: "Taille de la base",
				obsStorageRows: "Enregistrements",
				obsStorageSources: "Lignes de sources",
				obsStorageRange: "Plage des enregistrements",
				obsHostRanking: "Domaines sources",
				obsHostDomain: "Domaine",
				obsHostSources: "Sources",
				obsErrorRanking: "Répartition des erreurs",
				obsErrorCode: "Code d'erreur",
				obsErrorCount: "Occurrences",
				obsErrorLastMessage: "Dernier message",
				obsAllErrorCodes: "Tous les codes",
				obsErrorFilter: "Code d'erreur",
				obsImportDone: "{sessions} sessions analysées, {imported} importées (cible identifiée pour {identified}), {updated} mises à jour, déjà présentes {skipped}, hors plage {filtered}",
				obsImportSqlite: "Aucun journal de session JSONL trouvé : ce profil stocke les sessions dans SQLite (sessions.sqlite) ; l'import d'historique ne lit que les journaux JSONL.",
				obsRange_24h: "24 heures",
				obsRange_7d: "7 jours",
				obsRange_30d: "30 jours",
				obsRangeSince: "Depuis {date}",
				obsCalendarPrev: "Mois précédent",
				obsCalendarNext: "Mois suivant",
				obsRangeUntilNow: "Jusqu'à maintenant",
				obsRangePickEnd: "Choisissez une date de fin",
				obsPrevPage: "Page précédente",
				obsNextPage: "Page suivante",
				obsPageNumber: "Page {page}",
				obsPageSize: "{size} par page",
				obsPageJump: "Aller à",
				obsPageUnit: "page",
				obsPageSizeLabel: "Lignes par page",
				obsImportRange: "Plage d'importation",
				obsHistoricalTarget: "Historique",
				sidebarTitle: "Recherche web",
				cardSummary: "Recherche web multi-protocoles : configurez les fournisseurs et clés et consultez l'observabilité (espace complet dans la barre latérale Recherche web).",
				cardEntryTitle: "Paramètres et observabilité de la recherche web",
				cardEntryDesc: "Les réglages et l'observabilité sont désormais dans le panneau dédié « Recherche web » de la barre latérale gauche : espace plus large, cartes fournisseurs plus lisibles et analyses en direct.",
				cardOpenConfig: "Ouvrir les réglages",
				cardOpenObs: "Ouvrir l'observabilité",
				cardPinHint: "L'entrée de la barre latérale est épinglée par défaut ; si elle est regroupée sous « Plus », vous pouvez la réépingler depuis ce menu. Les boutons ci-dessus ouvrent directement chaque page.",
				navGroupSearch: "Recherche",
				navGroupObs: "Observabilité",
				navConfig: "Réglages",
				navOverview: "Vue d'ensemble",
				navRecords: "Historique",
				configIntro: "Choisissez le backend par mode de recherche, protocole et fournisseur. Les champs vides utilisent les valeurs par défaut ; l'enregistrement est immédiatement actif, sans redémarrage.",
				overviewIntro: "Taux de réussite, latence, qualité des sources et tendances. Cliquez sur une ligne du classement pour voir les enregistrements correspondants.",
				recordsIntro: "Filtrez les recherches par statut, code d'erreur ou requête. Dépliez une ligne pour lire la réponse et les sources.",
				dataIntro: "Consultez l'occupation du stockage local, importez l'historique depuis les sessions, exportez les données ou effacez les observations.",
				activeSource: "Source active",
				keyConfiguredShort: "Clé configurée",
				keyMissingShort: "Clé absente",
				shapeInProtocolDesc: "Ajoute un outil de recherche aux requêtes du modèle qui décide quand chercher tout en répondant.",
				shapeStandaloneDesc: "Appelle directement une API de recherche autonome pour obtenir des sources structurées, sans tour de modèle.",
				activeBadge: "Actif",
				savedTargetBadge: "Configuré",
				docsLink: "Documentation",
				basicSection: "Paramètres de base",
				basicSectionDesc: "Endpoint, modèle et nombre de résultats. Laissez vide pour la valeur officielle.",
				credentialSection: "Identifiants et clé API",
				credentialSectionDesc: "Résout les clés via des références d'identifiants (service d'identifiants / variables d'environnement), ou collez une nouvelle clé pour la stocker dans le coffre — jamais dans le fichier de configuration.",
				refChainLabel: "Chaîne d'identifiants",
				toggleKeyVisibility: "Afficher / masquer la clé",
				testUsesNewKey: "Le test utilise la nouvelle clé saisie (non enregistrée)",
				advancedDesc: "Nom d'outil, filtres de domaine, fraîcheur, longueur des extraits, paramètres de raisonnement et mapping de réponse.",
				advancedCount: "{count} champs",
				advancedConfigured: "{count} définis",
				browsingOther: "Vous consultez une autre combinaison, pas encore active. Le backend actif est « {active} ». Enregistrez pour basculer.",
				backToActive: "Revenir à l'active",
				allSaved: "Tout est enregistré",
				saveSuccess: "Enregistré et actif",
				fixInvalidBeforeSave: "Corrigez les champs en rouge avant d'enregistrer",
				openObsShortcut: "Voir l'observabilité",
				qualityMetricsTitle: "Qualité des sources et réponses",
				metricTargetsSub: "{count} cibles distinctes",
				metricSuccessSub: "{ok}/{total} réussies",
				metricSourcesSub: "Sources moyennes par appel",
				clickRowHint: "Cliquez sur une ligne pour voir les enregistrements",
				noErrorsTitle: "Aucun échec enregistré",
				noErrorsHint: "Toutes les recherches du filtre actuel ont réussi.",
				clearSearch: "Effacer la requête",
				obsTotalCount: "{count} enregistrements",
				obsAnswerTitle: "Texte de la réponse",
				obsExportTitle: "Exporter les observations",
				obsExportDesc: "Exporte tous les enregistrements correspondant à la plage, à la cible et à l'inclusion des tests actuels, sans limite de pagination.",
				obsError: "Échec de la requête",
				obsRetry: "Réessayer"
			},
			de: {
				description: "Multiprotokoll-Websuche: protokollintegriert (Chat Completions / Responses / Anthropic Messages) und eigenständige Suche, nach Anbieter ausgewählt.",
				loading: "Konfiguration wird gelesen…",
				loadFailed: "Die Konfiguration konnte nicht gelesen werden; versuchen Sie es erneut, sobald der Plugin-Dienst verfügbar ist.",
				unsaved: "Nicht gespeichert",
				save: "Speichern",
				saving: "Wird gespeichert…",
				discard: "Änderungen verwerfen",
				shape: "Suchart",
				shapeInProtocol: "Protokollintegrierte Suche",
				shapeStandalone: "Eigenständige Suche",
				protocol: "Protokoll",
				vendor: "Anbieter",
				advanced: "Erweiterte Optionen",
				fieldPlaceholder: "Leer = Standardwert",
				unsupported: "Nicht unterstützt",
				full: "Vollständig",
				degraded: "Eingeschränkt",
				custom: "Benutzerdefiniert",
				unsupportedVendors: "In diesem Build nicht angebundene Kombinationen (der Anbieter kann in einem anderen Protokoll funktionieren)",
				customNotice: "Benutzerdefinierte Endpunkte liegen in Ihrer Verantwortung; testen Sie nach dem Speichern.",
				fillFromTemplate: "Aus Vorlage vorbelegen (nur Referenz)",
				templateFillHint: "Das Wählen einer Vorlage füllt nur die Felder unten aus; die Vorlage selbst wird nicht gespeichert und die Auswahl nach der Verwendung zurückgesetzt.",
				templatePlaceholder: "Vorlage wählen…",
				templateUsed: "Zuletzt verwendet: {name}",
				templateOverwrite: "„{name}“ überschreibt die aktuelle Konfiguration (einschließlich gespeicherter Werte)",
				templateApply: "Vorlage anwenden",
				templateCancel: "Abbrechen",
				resetToSaved: "Auf gespeicherte Konfiguration zurücksetzen",
				test: "Verbindung testen",
				testing: "Wird getestet…",
				testOk: "Verbindung erfolgreich",
				testFailed: "Test fehlgeschlagen",
				testSources: "Quellen",
				testDegraded: "eingeschränkte Kombination",
				testNoSourcesByDesign: "diese Kombination liefert keine Quellen",
				testNoSourcesPartial: "keine Quellen: Die Suche wurde möglicherweise nicht ausgeführt oder es gab keine zitierbare Seite",
				testNoSourcesFull: "keine Quellen zurückgegeben; prüfen Sie Werkzeugname und Endpunkt",
				modelLockedHint: "Diese Kombination unterstützt nur dieses Modell; es kann nicht geändert werden.",
				apiKey: "API-Schlüssel",
				apiKeyHint: "Wird nur schreibend über den Anmeldedaten-Dienst (~/.dsh/.credentials.yaml) gespeichert, nie in der Konfigurationsdatei. Leer lassen, um den aktuellen Schlüssel beizubehalten.",
				apiKeySet: "Schlüssel konfiguriert",
				apiKeyUnset: "Kein Schlüssel",
				apiKeyByReference: "Hängt von der Anmeldedaten-Referenz ab",
				invalidPositive: "Geben Sie eine positive ganze Zahl ein oder lassen Sie das Feld für den Standardwert leer.",
				invalidRange: "Geben Sie eine ganze Zahl von 1 bis {max} ein oder lassen Sie das Feld für den Standardwert leer.",
				invalidRefName: "Geben Sie einen gültigen Referenznamen für Anmeldedaten ein (Buchstabe oder Unterstrich am Anfang; nur Buchstaben, Ziffern und Unterstriche).",
				invalidJson: "Geben Sie ein JSON-Objekt ein oder lassen Sie das Feld leer, um es wegzulassen.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Eigenständige Suche",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Benutzerdefiniert",
				opt_thinking_default: "default (Modell folgen)",
				opt_thinking_disabled: "disabled (Denken aus, schneller)",
				opt_effort_empty: "nicht gesendet (Modell folgen)",
				opt_effort_low: "low (niedrig)",
				opt_effort_medium: "medium (mittel)",
				opt_effort_high: "high (hoch)",
				opt_effort_xhigh: "xhigh (sehr hoch)",
				opt_effort_max: "max (maximal)",
				opt_searchEngine_search_std: "search_std (Zhipu Basis)",
				opt_searchEngine_search_pro: "search_pro (Zhipu erweitert)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "Keine Begrenzung",
				opt_searchRecencyFilter_oneDay: "Letzter Tag",
				opt_searchRecencyFilter_oneWeek: "Letzte Woche",
				opt_searchRecencyFilter_oneMonth: "Letzter Monat",
				opt_searchRecencyFilter_oneYear: "Letztes Jahr",
				opt_contentSize_medium: "medium (Zusammenfassung)",
				opt_contentSize_high: "high (ausführlich)",
				opt_searchStrategy_turbo: "turbo (schnellste)",
				opt_searchStrategy_max: "max (tief)",
				opt_searchStrategy_agent: "agent (agentisch)",
				opt_searchStrategy_agent_max: "agent_max (agentisch + tief)",
				opt_freshness_empty: "nicht gesendet",
				opt_freshness_noLimit: "Keine Begrenzung",
				opt_freshness_oneDay: "Letzter Tag",
				opt_freshness_oneWeek: "Letzte Woche",
				opt_freshness_oneMonth: "Letzter Monat",
				opt_freshness_oneYear: "Letztes Jahr",
				opt_searchContextSize_low: "low (wenig)",
				opt_searchContextSize_medium: "medium (ausgeglichen)",
				opt_searchContextSize_high: "high (mehr)",
				opt_externalWebAccess_empty: "Endpunkt-Standard folgen (an)",
				opt_externalWebAccess_true: "true (Live-Web)",
				opt_externalWebAccess_false: "false (nur Cache/Index)",
				opt_returnTokenBudget_empty: "nicht gesendet",
				opt_returnTokenBudget_default: "default (Standardbudget)",
				opt_returnTokenBudget_unlimited: "unlimited (ohne Obergrenze)",
				opt_responseInclusion_empty: "Standard (full)",
				opt_responseInclusion_full: "full (alle Blöcke zurückgeben)",
				opt_responseInclusion_excluded: "excluded (bereits verbrauchte Blöcke weglassen)",
				hint_baseURL: "Endpunkt-Präfix: offiziell oder eigenes Gateway. Leer = Standard der Kombination; Protokollpfade fügt das Plugin hinzu, /responses hier also nicht wiederholen.",
				hint_apiKeyEnv: "Anmeldedaten-Referenz: Schlüsselname im Anmeldedaten-Dienst oder in der Umgebung. Leer = Standardkette der Kombination (z. B. ZAI_CODING_CN_API_KEY, dann ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Lokales Zeitlimit einer Suche. Bei Ablauf wird WEB_PROVIDER_TIMEOUT erfasst, statt auf das Tool-Budget zu warten; leer nutzt 25000, der Verbindungstest 60000.",
				hint_model: "Modellname; er muss an diesem Endpunkt existieren und integrierte Suche unterstützen. Leer = Standard der Kombination; ein Modell ohne Suchunterstützung sucht nie.",
				hint_maxOutputTokens: "Ausgabegrenze für einen Suchzug (Schlussfolgern + Werkzeuge + Antwort). Es ist eine Obergrenze, keine Reservierung; ein zu kleiner Wert kürzt den Zug und schneidet Suchrunden ab.",
				hint_toolType: "Name des in tools[] deklarierten Suchwerkzeugs. Der Standard folgt dem Anbieter; wählen Sie eine bekannte Schreibweise aus der Liste oder geben Sie einen gateway-spezifischen Namen ein. Ein falscher Name bedeutet, dass kein Suchblock erscheint.",
				hint_includeSources: "Die vollständige Quellenliste anfordern (include). Bei echten OpenAI-Endpunkten ist das Feld nur für include gedacht; ohne es bleiben nur Zitationsannotationen. Für Gateways, die es ablehnen, ausschalten.",
				hint_reasoningEffort: "Denkstufe (reasoning.effort). Der Satz hängt vom Modell ab; eine nicht unterstützte Stufe liefert 400 und das Plugin versucht es ohne sie erneut. Leer sendet nichts.",
				hint_searchContextSize: "Wie viel Suchkontext das Modell erreicht: low spart Token, medium gleicht aus, high ist vollständiger. Das beeinflusst Latenz und Kosten, nicht die Quellenzahl.",
				hint_allowedDomains: "Nur Ergebnisse dieser Domains, durch Kommas getrennt, ohne Schema. OpenAI begrenzt auf 100; es schließt blockedDomains aus (Anthropic liefert 400, das Plugin sendet zuerst allowed).",
				hint_blockedDomains: "Diese Domains blockieren, durch Kommas getrennt, ohne Schema. Schließt allowedDomains aus; die Unterstützung variiert und nicht unterstützende Gateways ignorieren es.",
				hint_excludedDomains: "Diese Domains ausschließen (OpenRouter). Manche Engines behandeln es als unvereinbar mit allowedDomains: Exa akzeptiert beides, andere liefern möglicherweise 400.",
				hint_userLocation: "Zweistelliger Ländercode (z. B. US) für geografische Gewichtung. Manche Endpunkte unterstützen es, andere ignorieren es; Anthropic akzeptiert auch Stadt/Zeitzone, hier wird nur das Land angeboten.",
				hint_maxUses: "Maximale Aufrufe des Suchwerkzeugs pro Anfrage. Danach liefert der Endpunkt einen Fehler statt zu suchen, was Kosten und Latenz begrenzt.",
				hint_thinking: "default folgt dem Modell; disabled schaltet das Denken aus (schneller, günstiger). Manche Modelle denken immer und antworten mit 400 auf disabled; das Plugin versucht es ohne den Schalter erneut.",
				hint_effort: "Anthropic output_config.effort-Stufe. Unterstützte Stufen unterscheiden sich je Modell; eine abgelehnte Stufe wird ohne sie erneut versucht. Leer sendet nichts.",
				hint_searchEngine: "Zhipu-Suchmaschine; Preis und Fähigkeiten unterscheiden sich: std Basis, pro erweitert, sogou und quark haben eigene Kontingente und Grenzen.",
				hint_searchEngineCustom: "Der Engine-Wert wird vom Gateway definiert. Häufige Schreibweisen sind aufgeführt (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, selbst gehostetes searxng / google / bing); geben Sie jeden anderen Wert ein. Bei der Zhipu-Vorlage sendet ein leerer Wert search_std (die API verlangt es); andere Vorlagen nutzen diesen Parameter nicht.",
				hint_count: "Ergebnisanzahl: 1-50 für Zhipu und DeepSeek, 1-20 für Kimi (höhere Werte werden gekappt). Ein von der Anfrage übergebenes maxResults hat Vorrang; der konfigurierte Wert gilt nur, wenn die Anfrage es weglässt. Unabhängig von der Anzahl der Digest-Einträge.",
				hint_searchRecencyFilter: "Nur Seiten, die in diesem Zeitfenster veröffentlicht wurden. Engere Fenster senken den Recall, verbessern aber aktualitätskritische Abfragen.",
				hint_contentSize: "Snippet-Größe: medium spart Token, high liefert mehr Details zu höherem Preis.",
				hint_searchDomainFilter: "Quelldomains einschränken, durch Kommas getrennt, ohne Schema. Leer = unbegrenzt; nicht unterstützende Engines ignorieren es.",
				hint_requireSearch: "Ohne Suchergebnisse nicht antworten, um die Fundierung zu wahren. Standardmäßig aus; wenn an, schlägt eine leere Ergebnismenge fehl, statt aus Modellwissen zu antworten.",
				hint_searchPrompt: "Ergebnis-Fusions-Prompt, der steuert, wie Suchinhalte eingebunden werden. Leer = offizieller Standard.",
				hint_searchStrategy: "Qwen-Suchstrategie: turbo am schnellsten, max am tiefsten, agent/agent_max agentisch. Tiefere Strategien sind langsamer und teurer.",
				hint_forcedSearch: "Eine Suche erzwingen, auch wenn das Modell sie für unnötig hält. Für Anfragen, die online sein müssen.",
				hint_freshness: "Nur Ergebnisse in diesem Zeitfenster (Qwen). Leer = unbegrenzt; das Qwen-Gegenstück zur Zhipu-Aktualität.",
				hint_assignedSiteList: "Auf diese Sites beschränken, durch Kommas getrennt (Qwen). Leer = unbegrenzt; ähnlich der Zhipu-Domainfilterung.",
				hint_searchExtension: "Qwen-Sucherweiterungsparameter, unverändert weitergegeben. Leer lässt ihn weg; zulässige Werte siehe Qwen-Dokumentation.",
				hint_promptIntervene: "Qwen-Prompt-Interventionsparameter, unverändert weitergegeben. Leer lässt ihn weg; nur ändern, wenn die Semantik bekannt ist.",
				hint_engine: "OpenRouter-Suchmaschine: auto (nativ wenn verfügbar, sonst Exa), native (anbietereigen), oder exa/firecrawl/parallel/perplexity. Engines unterscheiden sich in Preis und Fähigkeit.",
				hint_mode: "Engine-spezifischer Modus: Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Leer = Engine-Standard.",
				hint_maxCharacters: "Zeichengrenze pro Ergebnis. Sie hat Vorrang vor searchContextSize, wenn beide gesetzt sind; leer lässt die Engine wählen.",
				hint_externalWebAccess: "Ob Live-Seiten abgerufen werden: leer folgt dem Endpunkt-Standard (an); false nutzt nur Cache/Index, nützlich für reproduzierbare oder compliance-eingeschränkte Läufe.",
				hint_returnTokenBudget: "Inhaltsbudget pro Suchlauf: default Standard, unlimited ohne Obergrenze (langsamer, teurer). Nur GPT-5+ Reasoning-Modelle.",
				hint_searchContentTypes: "Angeforderte Ergebnistypen, durch Kommas getrennt: text und image. Mit image werden auch Bilderseiten zurückgegeben und Bildanzahl sowie Bildunterschrift aktiviert.",
				hint_imageMaxResults: "Anzahl der Bilderseiten. 0 oder leer deaktiviert die Bildersuche; gilt nur, wenn searchContentTypes image enthält.",
				hint_imageCaption: "Kurze Bildbeschreibungen anfordern. Hilfreich zum Filtern und Anzeigen, bei etwas größerer Antwort.",
				hint_responseInclusion: "Darstellung der Suchblöcke: full gibt alles zurück, excluded lässt bereits von der Codeausführung verbrauchte Blöcke weg, um Ausgabetoken zu sparen. Nur web_search_20260318+.",
				hint_xSearch: "X/Twitter-Suchparameter von OpenRouter und xAI als JSON-Objekt, z. B. {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Leer deaktiviert es.",
				hint_maxResults: "Ergebnisse pro Suche (OpenRouter 1-25, manche Engines 1-20). Mit maxTotalResults kombinieren, um Kosten und Kontext zu begrenzen.",
				hint_maxTotalResults: "Kumulative Ergebnisobergrenze über alle Suchen einer Anfrage. Danach weist der Endpunkt das Modell an, die Suche zu beenden.",
				hint_includeContent: "Auch Seiteninhalt zurückgeben. Das erhöht Antwortgröße und Tokenverbrauch deutlich; aus lassen, wenn Titel und Snippets genügen. Bei der Zhipu-Vorlage wird content_size auf high fixiert; ausschalten, um die Snippet-Länge selbst zu steuern.",
				hint_digestEntries: "Wie viele Ergebnisse der Inhalts-Digest enthält (1-20). Es formt nur den Digest-Text; Quellen werden nicht gekürzt. Leer = 8.",
				hint_digestSnippetChars: "Maximale Zeichen pro Digest-Eintrag (1-2000); längere Snippets werden gekürzt. Leer = 200.",
				hint_timeoutSeconds: "Anfrage-Timeout in Sekunden (Kimi 1-60). Ein Timeout lässt die Suche fehlschlagen; für lange Abfragen erhöhen.",
				hint_oriQuestion: "Die auslösende Nutzereingabe anhängen (Leerraum zusammengefasst, auf 128 Zeichen gekürzt), damit DeepSeek nach Absicht sortieren kann. Wird außerhalb einer Sitzung oder ohne Nutzereingabe weggelassen; nur DeepSeek-Vorlagen.",
				hint_localization: "Lokalisierungs-IP für geografisches Ranking. Nur eine gültige IPv4/IPv6 wird gesendet; leere oder fehlerhafte Werte werden weggelassen.",
				hint_path: "Anfragepfad relativ zu baseURL. Für benutzerdefinierte Gateways erforderlich; bei integrierten Zielen durch das Protokoll festgelegt.",
				hint_queryField: "Name des Abfragefelds im Anfragetext. Leer = Vorlagenstandard (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Name des Anzahlfelds im Anfragetext. Leer = Vorlagenstandard (count für Zhipu/DeepSeek, limit für Kimi).",
				hint_resultsPath: "Punktpfad zum Ergebnisarray, z. B. data.items. Leer = Vorlagenstandard (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Name des URL-Felds pro Ergebnis. Leer = Vorlagenstandard (link für Zhipu, sonst url).",
				hint_titleField: "Name des Titelfelds pro Ergebnis. Leer = Vorlagenstandard (title).",
				hint_snippetField: "Name des Snippet-Felds pro Ergebnis. Leer = Vorlagenstandard (content für Zhipu, sonst snippet).",
				hint_dateField: "Name des Datumsfelds pro Ergebnis. Leer = Datumsangaben werden nicht ausgewertet; nur setzen, wenn die Antwort sie enthält.",
				hint_contentField: "Name des Langtextfelds pro Ergebnis. Der Text wird zur Quellzusammenfassung (max. 2000 Zeichen, entfällt bei Gleichheit mit snippet) und dient als Rückfall für den content-Digest, wenn snippet leer ist; leer = Rückfall auf das Feld summary.",
				field_baseURL: "Endpunkt",
				field_apiKeyEnv: "Anmeldedaten-Referenz",
				field_requestTimeoutMs: "Anfrage-Timeout (ms)",
				field_model: "Modell",
				field_maxOutputTokens: "Ausgabegrenze",
				field_count: "Ergebnisanzahl",
				field_maxUses: "Max. Suchaufrufe",
				field_searchEngine: "Suchmaschine",
				field_searchRecencyFilter: "Aktualität",
				field_contentSize: "Snippet-Größe",
				field_searchDomainFilter: "Domainfilter",
				field_requireSearch: "Suchergebnisse erforderlich",
				field_searchPrompt: "Such-Prompt",
				field_reasoningEffort: "Denkintensität",
				field_thinking: "Denkmodus",
				field_effort: "Denkstufe",
				field_includeSources: "Vollständige Quellen anfordern",
				field_includeContent: "Inhalt einbeziehen",
				field_digestEntries: "Digest-Einträge",
				field_digestSnippetChars: "Zeichen pro Eintrag",
				field_timeoutSeconds: "Timeout (s)",
				field_oriQuestion: "Ursprüngliche Frage",
				field_localization: "Lokalisierungs-IP",
				field_path: "Anfragepfad",
				field_template: "Kompatible Vorlage",
				field_toolType: "Name des Suchwerkzeugs",
				field_queryField: "Abfragefeld",
				field_countField: "Anzahlfeld",
				field_resultsPath: "Ergebnispfad",
				field_urlField: "URL-Feld",
				field_titleField: "Titelfeld",
				field_snippetField: "Snippet-Feld",
				field_dateField: "Datumsfeld",
				field_contentField: "Inhaltsfeld",
				field_searchContextSize: "Suchkontextgröße",
				field_allowedDomains: "Erlaubte Domains",
				field_blockedDomains: "Blockierte Domains",
				field_excludedDomains: "Ausgeschlossene Domains",
				field_userLocation: "Nutzerstandort",
				field_engine: "Engine",
				field_mode: "Engine-Modus",
				field_maxCharacters: "Max. Zeichen pro Ergebnis",
				field_externalWebAccess: "Live-Webzugriff",
				field_returnTokenBudget: "Rückgabe-Tokenbudget",
				field_searchContentTypes: "Suchinhaltstypen",
				field_imageMaxResults: "Max. Bilderseiten",
				field_imageCaption: "Bildunterschriften",
				field_responseInclusion: "Antwort-Einbeziehung",
				field_xSearch: "X-Suche (JSON)",
				field_maxResults: "Max. Ergebnisse",
				field_maxTotalResults: "Max. Gesamtergebnisse",
				field_searchStrategy: "Suchstrategie",
				field_forcedSearch: "Suche erzwingen",
				field_freshness: "Zeitfenster",
				field_assignedSiteList: "Zugewiesene Sites",
				field_searchExtension: "Sucherweiterung",
				field_promptIntervene: "Prompt-Intervention",
				tabNav: "Plugin-Navigation",
				tabConfig: "Konfiguration",
				tabObservability: "Beobachtung",
				obsOverview: "Übersicht",
				obsRecords: "Einträge",
				obsRange: "Zeitraum",
				obsRange_all: "Alle",
				obsTargetFilter: "Ziel",
				obsAllTargets: "Alle Ziele",
				obsIncludeTests: "Verbindungstests einbeziehen",
				obsRefresh: "Aktualisieren",
				obsRefreshing: "Wird aktualisiert…",
				obsExportJsonl: "JSONL exportieren",
				obsExportCsv: "CSV exportieren",
				obsMetricCount: "Suchvorgänge",
				obsMetricSuccess: "Erfolgsrate",
				obsMetricP95: "P95-Latenz",
				obsMetricSources: "Ø Quellen",
				obsMetricSummary: "Zusammenfassungsabdeckung",
				obsMetricEmptySource: "Ohne Quellen",
				obsMetricEmptyAnswer: "Leere Antwort",
				obsMetricTruncated: "Gekürzt",
				obsMetricTimeout: "Zeitüberschreitungsrate",
				obsTrendErrors: "Fehler",
				obsTargetRanking: "Ziel-Ranking",
				obsEmpty: "Noch keine Suchvorgänge",
				obsEmptyHint: "Führen Sie mit der aktuellen Konfiguration einen Verbindungstest aus oder warten Sie auf die nächste echte Suche.",
				obsEmptyFiltered: "Keine Einträge entsprechen diesen Filtern",
				obsEmptyFilteredHint: "Passen Sie Zeitraum, Ziel oder Status an und versuchen Sie es erneut.",
				obsClearFilters: "Filter zurücksetzen",
				obsNoData: "Keine Daten",
				obsTableTime: "Zeit",
				obsTableTarget: "Ziel",
				obsTableQuery: "Suchbegriff",
				obsTableDuration: "Dauer",
				obsTableSources: "Quellen",
				obsTableSummary: "Zusammenfassungen",
				obsTableStatus: "Status",
				obsTableErrors: "Fehler",
				obsStatusOk: "Erfolgreich",
				obsStatusFail: "Fehlgeschlagen",
				obsFilterStatus: "Status",
				obsAllStatuses: "Alle Status",
				obsFilterQuery: "Suchbegriff",
				obsFilterQueryHint: "Nach Suchbegriff filtern; Enter zum Anwenden",
				obsLoadMore: "Mehr laden",
				obsLoadingMore: "Wird geladen…",
				obsDetailsError: "Fehler",
				obsDetailsSources: "Quellen",
				obsDetailsKind: "Art",
				obsDetailsAnswer: "Antwortzeichen",
				obsDetailsRecordId: "Eintrags-ID",
				obsDetailsSession: "Sitzung",
				obsSourceSummary: "Zusammenfassung",
				obsSourceSnippet: "Ausschnitt",
				obsSourceNoTitle: "Ohne Titel",
				obsSourceNoHost: "Ohne Host",
				obsCopyJson: "JSON kopieren",
				obsCopied: "Kopiert",
				obsCopyFailed: "Kopieren fehlgeschlagen",
				obsDataManagement: "Datenverwaltung",
				obsClearHint: "Löschen entfernt alle Beobachtungseinträge unwiderruflich. Geben Sie DELETE zur Bestätigung ein.",
				obsClearPlaceholder: "DELETE eingeben",
				obsClear: "Beobachtungsdaten löschen",
				obsClearing: "Wird gelöscht…",
				obsCleared: "{count} Einträge gelöscht",
				obsRecordsCaption: "Sucheinträge",
				obsTrend: "Verlauf",
				obsTrendSuccess: "Erfolgsrate",
				obsTrendP95: "P95-Latenz",
				obsTrendAria: "Über {buckets} Zeitfenster, Erfolgsrate {min}–{max}",
				obsApplyFilters: "Anwenden",
				obsDetailsQuery: "Suchbegriff",
				obsAnswerEmpty: "Für diesen Eintrag wurde kein Antworttext gespeichert",
				obsRange_today: "Heute",
				obsRange_week: "Diese Woche",
				obsRange_month: "Dieser Monat",
				obsRange_quarter: "Dieses Quartal",
				obsRange_year: "Dieses Jahr",
				obsImport: "Suchverlauf importieren",
				obsImportHint: "Durchsucht lokale Sitzungsprotokolle nach web_search-Einträgen älterer Versionen; erneutes Ausführen ergänzt nur neue.",
				obsImporting: "Wird importiert…",
				obsImportProgress: "Importiere {done}/{total}",
				obsStorage: "Datenbankstatus",
				obsStorageSize: "Datenbankgröße",
				obsStorageRows: "Datensätze",
				obsStorageSources: "Quellzeilen",
				obsStorageRange: "Datensatzzeitraum",
				obsHostRanking: "Quelldomänen",
				obsHostDomain: "Domain",
				obsHostSources: "Quellen",
				obsErrorRanking: "Fehlerverteilung",
				obsErrorCode: "Fehlercode",
				obsErrorCount: "Anzahl",
				obsErrorLastMessage: "Letzte Meldung",
				obsAllErrorCodes: "Alle Fehlercodes",
				obsErrorFilter: "Fehlercode",
				obsImportDone: "{sessions} Sitzungen geprüft, {imported} importiert (Ziel erkannt für {identified}), {updated} aktualisiert, bereits vorhanden {skipped}, außerhalb {filtered}",
				obsImportSqlite: "Keine JSONL-Sitzungsprotokolle gefunden: Dieses Profil speichert Sitzungen in SQLite (sessions.sqlite); der Verlaufsimport liest nur JSONL-Protokolle.",
				obsRange_24h: "24 Stunden",
				obsRange_7d: "7 Tage",
				obsRange_30d: "30 Tage",
				obsRangeSince: "Seit {date}",
				obsCalendarPrev: "Vorheriger Monat",
				obsCalendarNext: "Nächster Monat",
				obsRangeUntilNow: "Bis jetzt",
				obsRangePickEnd: "Enddatum wählen",
				obsPrevPage: "Vorherige Seite",
				obsNextPage: "Nächste Seite",
				obsPageNumber: "Seite {page}",
				obsPageSize: "{size} pro Seite",
				obsPageJump: "Gehe zu",
				obsPageUnit: "Seite",
				obsPageSizeLabel: "Zeilen pro Seite",
				obsImportRange: "Importbereich",
				obsHistoricalTarget: "Verlauf",
				sidebarTitle: "Websuche",
				cardSummary: "Multiprotokoll-Websuche: Anbieter und Schlüssel konfigurieren und Such-Monitoring ansehen (voller Arbeitsbereich in der linken Seitenleiste Websuche).",
				cardEntryTitle: "Websuche: Einstellungen & Monitoring",
				cardEntryDesc: "Einstellungen und Monitoring befinden sich jetzt im eigenen Bereich „Websuche“ in der linken Seitenleiste: breiterer Arbeitsbereich, übersichtlichere Anbieterkarten und Live-Analysen.",
				cardOpenConfig: "Einstellungen öffnen",
				cardOpenObs: "Monitoring öffnen",
				cardPinHint: "Der Seitenleisten-Eintrag ist standardmäßig angeheftet; falls unter „Mehr“ gruppiert, kannst du ihn dort erneut anheften. Die Buttons oben öffnen die jeweilige Seite direkt.",
				navGroupSearch: "Suche",
				navGroupObs: "Monitoring",
				navConfig: "Sucheinstellungen",
				navOverview: "Übersicht",
				navRecords: "Verlauf",
				configIntro: "Backend nach Suchart, Protokoll und Anbieter wählen. Leere Felder nutzen Standardwerte; das Speichern wirkt sofort ohne Neustart.",
				overviewIntro: "Erfolgsrate, Latenz, Quellqualität und Trends. Klicke auf eine Ranglistenzeile, um passende Einträge anzuzeigen.",
				recordsIntro: "Filtere Suchen nach Status, Fehlercode oder Suchbegriff. Klappe eine Zeile auf, um Antwort und Quellen zu sehen.",
				dataIntro: "Speicherverbrauch der lokalen Datenbank ansehen, Verlauf aus Sitzungen importieren, Daten exportieren oder Beobachtungen dauerhaft löschen.",
				activeSource: "Aktive Quelle",
				keyConfiguredShort: "Schlüssel gesetzt",
				keyMissingShort: "Kein Schlüssel",
				shapeInProtocolDesc: "Fügt Modell-Anfragen ein Suchwerkzeug hinzu, mit dem das Modell beim Antworten selbst sucht.",
				shapeStandaloneDesc: "Ruft eine eigenständige Such-API direkt ab und liefert strukturierte Quellen ohne Modell-Dialogrunde.",
				activeBadge: "Aktiv",
				savedTargetBadge: "Gespeichert",
				docsLink: "Doku",
				basicSection: "Grundparameter",
				basicSectionDesc: "Endpunkt, Modell und Ergebnisanzahl. Leer lassen für den offiziellen Standardwert.",
				credentialSection: "Anmeldedaten & API-Schlüssel",
				credentialSectionDesc: "Schlüssel über Referenzen (Credentials-Dienst / Umgebungsvariablen) auflösen oder einen neuen API-Schlüssel im Tresor speichern — niemals in der Konfigurationsdatei.",
				refChainLabel: "Referenzkette",
				toggleKeyVisibility: "Schlüssel anzeigen / verbergen",
				testUsesNewKey: "Test nutzt den neu eingegebenen Schlüssel (noch nicht gespeichert)",
				advancedDesc: "Tool-Name, Domainfilter, Aktualität, Snippet-Länge, Reasoning-Parameter und Response-Mapping für Feineinstellungen.",
				advancedCount: "{count} Felder",
				advancedConfigured: "{count} gesetzt",
				browsingOther: "Du betrachtest eine andere Kombination – noch nicht aktiv. Aktiv ist „{active}“. Zum Wechseln speichern.",
				backToActive: "Zur aktiven",
				allSaved: "Gespeichert",
				saveSuccess: "Gespeichert und aktiv",
				fixInvalidBeforeSave: "Bitte markierte Felder vor dem Speichern korrigieren",
				openObsShortcut: "Monitoring ansehen",
				qualityMetricsTitle: "Quellen- und Antwortqualität",
				metricTargetsSub: "Über {count} Targets",
				metricSuccessSub: "{ok}/{total} erfolgreich",
				metricSourcesSub: "Ø Quellen pro Aufruf",
				clickRowHint: "Zeile klicken für Details",
				noErrorsTitle: "Keine Fehler aufgezeichnet",
				noErrorsHint: "Alle Suchen im aktuellen Filter waren erfolgreich.",
				clearSearch: "Suche leeren",
				obsTotalCount: "{count} Einträge",
				obsAnswerTitle: "Antworttext",
				obsExportTitle: "Beobachtungen exportieren",
				obsExportDesc: "Exportiert alle passenden Datensätze für Zeitraum, Target und Test-Filter, unabhängig von der Paginierung.",
				obsError: "Anfrage fehlgeschlagen",
				obsRetry: "Wiederholen"
			},
			ru: {
				description: "Мультипротокольный веб-поиск: встроенный в протокол (Chat Completions / Responses / Anthropic Messages) и автономный поиск, с выбором по поставщику.",
				loading: "Чтение конфигурации…",
				loadFailed: "Не удалось прочитать конфигурацию; повторите попытку, когда служба плагина станет доступна.",
				unsaved: "Не сохранено",
				save: "Сохранить",
				saving: "Сохранение…",
				discard: "Отменить изменения",
				shape: "Тип поиска",
				shapeInProtocol: "Встроенный в протокол поиск",
				shapeStandalone: "Автономный поиск",
				protocol: "Протокол",
				vendor: "Поставщик",
				advanced: "Дополнительно",
				fieldPlaceholder: "Пусто — значение по умолчанию",
				unsupported: "Не поддерживается",
				full: "Полный",
				degraded: "Ограниченный",
				custom: "Пользовательский",
				unsupportedVendors: "Комбинации, не подключённые в этой сборке (поставщик может работать в другом протоколе)",
				customNotice: "Пользовательские эндпоинты — ваша ответственность; проверьте после сохранения.",
				fillFromTemplate: "Заполнить из шаблона (справочно)",
				templateFillHint: "Выбор шаблона заполняет только поля ниже; сам шаблон не сохраняется, а выбор сбрасывается после использования.",
				templatePlaceholder: "Выбрать шаблон…",
				templateUsed: "Последний: {name}",
				templateOverwrite: "«{name}» перезапишет текущую конфигурацию (включая сохранённые значения)",
				templateApply: "Применить шаблон",
				templateCancel: "Отмена",
				resetToSaved: "Сбросить к сохранённой конфигурации",
				test: "Проверить подключение",
				testing: "Проверка…",
				testOk: "Подключение успешно",
				testFailed: "Проверка не удалась",
				testSources: "источников",
				testDegraded: "ограниченная комбинация",
				testNoSourcesByDesign: "эта комбинация не возвращает источники",
				testNoSourcesPartial: "источников нет: возможно, поиск не выполнялся или не было страниц для цитирования",
				testNoSourcesFull: "источники не возвращены; проверьте имя инструмента и эндпоинт",
				modelLockedHint: "Эта комбинация поддерживает только эту модель; изменить нельзя.",
				apiKey: "Ключ API",
				apiKeyHint: "Сохраняется только на запись через службу учётных данных (~/.dsh/.credentials.yaml), никогда в файле конфигурации. Оставьте пустым, чтобы сохранить текущий ключ.",
				apiKeySet: "Ключ настроен",
				apiKeyUnset: "Ключ не задан",
				apiKeyByReference: "Зависит от ссылки на учётные данные",
				invalidPositive: "Введите положительное целое число или оставьте пустым для значения по умолчанию.",
				invalidRange: "Введите целое число от 1 до {max} или оставьте пустым для значения по умолчанию.",
				invalidRefName: "Введите допустимое имя ссылки на учётные данные (первая — буква или подчёркивание; далее буквы, цифры и подчёркивания).",
				invalidJson: "Введите объект JSON или оставьте пустым, чтобы не отправлять.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Автономный поиск",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Пользовательский",
				opt_thinking_default: "default (следовать модели)",
				opt_thinking_disabled: "disabled (без рассуждений, быстрее)",
				opt_effort_empty: "не отправляется (следовать модели)",
				opt_effort_low: "low (низкий)",
				opt_effort_medium: "medium (средний)",
				opt_effort_high: "high (высокий)",
				opt_effort_xhigh: "xhigh (очень высокий)",
				opt_effort_max: "max (максимальный)",
				opt_searchEngine_search_std: "search_std (Zhipu базовый)",
				opt_searchEngine_search_pro: "search_pro (Zhipu расширенный)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "Без ограничений",
				opt_searchRecencyFilter_oneDay: "За последний день",
				opt_searchRecencyFilter_oneWeek: "За последнюю неделю",
				opt_searchRecencyFilter_oneMonth: "За последний месяц",
				opt_searchRecencyFilter_oneYear: "За последний год",
				opt_contentSize_medium: "medium (краткое)",
				opt_contentSize_high: "high (подробное)",
				opt_searchStrategy_turbo: "turbo (самый быстрый)",
				opt_searchStrategy_max: "max (глубокий)",
				opt_searchStrategy_agent: "agent (агентный)",
				opt_searchStrategy_agent_max: "agent_max (агентный + глубокий)",
				opt_freshness_empty: "не отправляется",
				opt_freshness_noLimit: "Без ограничений",
				opt_freshness_oneDay: "За последний день",
				opt_freshness_oneWeek: "За последнюю неделю",
				opt_freshness_oneMonth: "За последний месяц",
				opt_freshness_oneYear: "За последний год",
				opt_searchContextSize_low: "low (мало)",
				opt_searchContextSize_medium: "medium (баланс)",
				opt_searchContextSize_high: "high (больше)",
				opt_externalWebAccess_empty: "следовать настройке эндпоинта (вкл.)",
				opt_externalWebAccess_true: "true (живой веб)",
				opt_externalWebAccess_false: "false (только кэш/индекс)",
				opt_returnTokenBudget_empty: "не отправляется",
				opt_returnTokenBudget_default: "default (стандартный бюджет)",
				opt_returnTokenBudget_unlimited: "unlimited (без ограничений)",
				opt_responseInclusion_empty: "по умолчанию (full)",
				opt_responseInclusion_full: "full (вернуть все блоки)",
				opt_responseInclusion_excluded: "excluded (пропустить использованные блоки)",
				hint_baseURL: "Префикс эндпоинта: официальный или собственный шлюз. Пусто — значение по умолчанию комбинации; пути протокола добавляет плагин, поэтому не повторяйте здесь /responses.",
				hint_apiKeyEnv: "Ссылка на учётные данные: имя ключа в службе учётных данных или окружении. Пусто — цепочка по умолчанию комбинации (например, ZAI_CODING_CN_API_KEY, затем ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Локальный тайм-аут одного поиска. При истечении записывается WEB_PROVIDER_TIMEOUT вместо ожидания общего бюджета инструмента; пусто — 25000, тест подключения — 60000.",
				hint_model: "Имя модели; оно должно существовать на этом эндпоинте и поддерживать встроенный поиск. Пусто — значение по умолчанию комбинации; модель без поддержки поиска не будет искать.",
				hint_maxOutputTokens: "Лимит вывода на один поисковый ход (рассуждения + инструменты + ответ). Это потолок, а не резерв; слишком малое значение обрежет ход и поисковые раунды.",
				hint_toolType: "Имя инструмента поиска, объявленного в tools[]. Значение по умолчанию зависит от поставщика; выберите известное написание из списка или введите имя, специфичное для шлюза. При ошибке блок поиска не появится.",
				hint_includeSources: "Запросить полный список источников (include). На официальных эндпоинтах OpenAI поле работает только как include; без него остаются лишь аннотации цитирования. Отключите для шлюзов, которые его отклоняют.",
				hint_reasoningEffort: "Уровень рассуждений (reasoning.effort). Набор зависит от модели; неподдерживаемый уровень даёт 400, и плагин повторяет запрос без него. Пусто — ничего не отправляется.",
				hint_searchContextSize: "Сколько поискового контекста получает модель: low экономит токены, medium балансирует, high полнее. Влияет на задержку и стоимость, но не на число источников.",
				hint_allowedDomains: "Только результаты с этих доменов, через запятую, без схемы. OpenAI ограничивает 100; несовместимо с blockedDomains (Anthropic возвращает 400, плагин отправляет allowed первым).",
				hint_blockedDomains: "Блокировать эти домены, через запятую, без схемы. Несовместимо с allowedDomains; поддержка различается, неподдерживающие шлюзы игнорируют.",
				hint_excludedDomains: "Исключить эти домены (OpenRouter). Некоторые движки считают это несовместимым с allowedDomains: Exa принимает оба, другие могут вернуть 400.",
				hint_userLocation: "Двухбуквенный код страны (например, US) для географического смещения. Одни эндпоинты поддерживают его, другие игнорируют; Anthropic также принимает город/часовой пояс, здесь доступна только страна.",
				hint_maxUses: "Максимум вызовов инструмента поиска на запрос. По достижении эндпоинт возвращает ошибку вместо поиска, что ограничивает стоимость и задержку.",
				hint_thinking: "default следует модели; disabled отключает рассуждения (быстрее и дешевле). Некоторые модели всегда рассуждают и отвечают 400 на disabled; плагин повторяет запрос без переключателя.",
				hint_effort: "Уровень output_config.effort Anthropic. Поддерживаемые уровни различаются по моделям; отклонённый уровень повторяется без него. Пусто — ничего не отправляется.",
				hint_searchEngine: "Поисковый движок Zhipu; цена и возможности различаются: std базовый, pro расширенный, у sogou и quark свои квоты и лимиты.",
				hint_searchEngineCustom: "Значение движка определяется шлюзом. Перечислены частые написания (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, собственные searxng / google / bing); введите любое другое значение. В шаблоне Zhipu пустое значение отправляет search_std (API этого требует); другие шаблоны этот параметр не используют.",
				hint_count: "Число результатов: 1–50 для Zhipu и DeepSeek, 1–20 для Kimi (большие значения ограничиваются). maxResults из запроса имеет приоритет; настроенное значение применяется, только если запрос его не указал. Не зависит от числа записей дайджеста.",
				hint_searchRecencyFilter: "Только страницы, опубликованные в этом окне. Более узкие окна снижают полноту, но улучшают запросы, чувствительные к свежести.",
				hint_contentSize: "Размер фрагмента: medium экономит токены, high даёт больше деталей по более высокой цене.",
				hint_searchDomainFilter: "Ограничить домены источников, через запятую, без схемы. Пусто — без ограничений; неподдерживающие движки игнорируют.",
				hint_requireSearch: "Не отвечать без результатов поиска, сохраняя обоснованность. По умолчанию выкл.; при включении пустой результат приводит к ошибке вместо ответа из знаний модели.",
				hint_searchPrompt: "Промпт объединения результатов, управляющий встраиванием поискового контента. Пусто — официальное значение по умолчанию.",
				hint_searchStrategy: "Стратегия поиска Qwen: turbo самая быстрая, max самая глубокая, agent/agent_max агентная. Глубокие стратегии медленнее и дороже.",
				hint_forcedSearch: "Принудительный поиск, даже если модель считает его ненужным. Для запросов, которые должны быть онлайн.",
				hint_freshness: "Только результаты в этом окне (Qwen). Пусто — без ограничений; аналог свежести Zhipu для Qwen.",
				hint_assignedSiteList: "Ограничить этими сайтами, через запятую (Qwen). Пусто — без ограничений; похоже на фильтр доменов Zhipu.",
				hint_searchExtension: "Параметр расширения поиска Qwen, передаётся как есть. Пусто — не отправляется; допустимые значения см. в документации Qwen.",
				hint_promptIntervene: "Параметр вмешательства в промпт Qwen, передаётся как есть. Пусто — не отправляется; не меняйте, если не знаете семантику.",
				hint_engine: "Поисковый движок OpenRouter: auto (нативный, если доступен, иначе Exa), native (встроенный у поставщика) или exa/firecrawl/parallel/perplexity. Движки различаются ценой и возможностями.",
				hint_mode: "Режим движка: Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Пусто — значение движка по умолчанию.",
				hint_maxCharacters: "Лимит символов на результат. Имеет приоритет над searchContextSize, если заданы оба; пусто — выбор движка.",
				hint_externalWebAccess: "Загружать ли живые страницы: пусто — настройка эндпоинта (вкл.); false использует только кэш/индекс, полезно для воспроизводимых или ограниченных требованиями запусков.",
				hint_returnTokenBudget: "Бюджет контента на один поиск: default стандартный, unlimited без ограничений (медленнее и дороже). Только модели рассуждений GPT-5+.",
				hint_searchContentTypes: "Запрашиваемые типы результатов, через запятую: text и image. С image также возвращаются изображения и активируются число изображений и подпись.",
				hint_imageMaxResults: "Число результатов-изображений. 0 или пусто отключает поиск изображений; применяется только если searchContentTypes содержит image.",
				hint_imageCaption: "Запрашивать краткие описания изображений. Помогает при фильтрации и отображении, ответ немного больше.",
				hint_responseInclusion: "Как показывать блоки поиска: full возвращает всё, excluded пропускает блоки, уже использованные выполнением кода, экономя выходные токены. Только web_search_20260318+.",
				hint_xSearch: "Параметры поиска по X/Twitter от OpenRouter и xAI в виде объекта JSON, например {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Пусто отключает.",
				hint_maxResults: "Результатов на поиск (OpenRouter 1–25, некоторые движки 1–20). Сочетайте с maxTotalResults, чтобы ограничить стоимость и контекст.",
				hint_maxTotalResults: "Суммарный предел результатов по всем поискам в одном запросе. По достижении эндпоинт просит модель остановить поиск.",
				hint_includeContent: "Также возвращать содержимое страницы. Это заметно увеличивает размер ответа и расход токенов; оставьте выкл., если хватает заголовков и фрагментов. В шаблоне Zhipu фиксирует content_size на high; отключите, чтобы управлять длиной фрагмента самостоятельно.",
				hint_digestEntries: "Сколько результатов включает дайджест контента (1–20). Влияет только на текст дайджеста; источники не обрезаются. Пусто — 8.",
				hint_digestSnippetChars: "Максимум символов на запись дайджеста (1–2000); более длинные фрагменты обрезаются. Пусто — 200.",
				hint_timeoutSeconds: "Тайм-аут запроса в секундах (Kimi 1–60). При тайм-ауте поиск завершается ошибкой; для длинных запросов увеличьте.",
				hint_oriQuestion: "Приложить сообщение пользователя, вызвавшее этот поиск (пробелы сжаты, обрезано до 128 символов), чтобы DeepSeek учитывал намерение. Не передаётся вне сеанса или без сообщения пользователя; только шаблоны DeepSeek.",
				hint_localization: "IP локализации для географического ранжирования. Отправляется только корректный IPv4/IPv6; пустые или некорректные значения опускаются.",
				hint_path: "Путь запроса относительно baseURL. Обязателен для пользовательских шлюзов; для встроенных целей задаётся протоколом.",
				hint_queryField: "Имя поля запроса в теле. Пусто — значение шаблона (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Имя поля количества в теле. Пусто — значение шаблона (count для Zhipu/DeepSeek, limit для Kimi).",
				hint_resultsPath: "Путь через точку к массиву результатов, например data.items. Пусто — значение шаблона (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Имя поля URL каждого результата. Пусто — значение шаблона (link для Zhipu, url в остальных).",
				hint_titleField: "Имя поля заголовка каждого результата. Пусто — значение шаблона (title).",
				hint_snippetField: "Имя поля фрагмента каждого результата. Пусто — значение шаблона (content для Zhipu, snippet в остальных).",
				hint_dateField: "Имя поля даты каждого результата. Пусто — даты не разбираются; задавайте, только если ответ их содержит.",
				hint_contentField: "Имя поля длинного текста каждого результата. Текст становится сводкой источника (до 2000 символов, не пишется при совпадении со snippet) и служит запасным вариантом для content-дайджеста, если snippet пуст; пусто — берётся поле summary.",
				field_baseURL: "Эндпоинт",
				field_apiKeyEnv: "Ссылка на учётные данные",
				field_requestTimeoutMs: "Тайм-аут запроса (мс)",
				field_model: "Модель",
				field_maxOutputTokens: "Лимит вывода",
				field_count: "Число результатов",
				field_maxUses: "Макс. вызовов поиска",
				field_searchEngine: "Поисковый движок",
				field_searchRecencyFilter: "Свежесть",
				field_contentSize: "Размер фрагмента",
				field_searchDomainFilter: "Фильтр доменов",
				field_requireSearch: "Требовать поиск",
				field_searchPrompt: "Промпт поиска",
				field_reasoningEffort: "Глубина рассуждений",
				field_thinking: "Режим рассуждений",
				field_effort: "Уровень усилий",
				field_includeSources: "Запросить все источники",
				field_includeContent: "Включить содержимое",
				field_digestEntries: "Записей дайджеста",
				field_digestSnippetChars: "Символов на запись",
				field_timeoutSeconds: "Тайм-аут (с)",
				field_oriQuestion: "Исходный вопрос",
				field_localization: "IP локализации",
				field_path: "Путь запроса",
				field_template: "Совместимый шаблон",
				field_toolType: "Имя инструмента поиска",
				field_queryField: "Поле запроса",
				field_countField: "Поле количества",
				field_resultsPath: "Путь результатов",
				field_urlField: "Поле URL",
				field_titleField: "Поле заголовка",
				field_snippetField: "Поле фрагмента",
				field_dateField: "Поле даты",
				field_contentField: "Поле содержимого",
				field_searchContextSize: "Размер поискового контекста",
				field_allowedDomains: "Разрешённые домены",
				field_blockedDomains: "Заблокированные домены",
				field_excludedDomains: "Исключённые домены",
				field_userLocation: "Местоположение",
				field_engine: "Движок",
				field_mode: "Режим движка",
				field_maxCharacters: "Макс. символов на результат",
				field_externalWebAccess: "Доступ к живому вебу",
				field_returnTokenBudget: "Бюджет токенов ответа",
				field_searchContentTypes: "Типы контента поиска",
				field_imageMaxResults: "Макс. изображений",
				field_imageCaption: "Подписи изображений",
				field_responseInclusion: "Включение в ответ",
				field_xSearch: "Поиск в X (JSON)",
				field_maxResults: "Макс. результатов",
				field_maxTotalResults: "Макс. всего результатов",
				field_searchStrategy: "Стратегия поиска",
				field_forcedSearch: "Принудительный поиск",
				field_freshness: "Свежесть",
				field_assignedSiteList: "Заданные сайты",
				field_searchExtension: "Расширение поиска",
				field_promptIntervene: "Вмешательство в промпт",
				tabNav: "Навигация плагина",
				tabConfig: "Настройки",
				tabObservability: "Наблюдение",
				obsOverview: "Обзор",
				obsRecords: "Записи",
				obsRange: "Период",
				obsRange_all: "Все",
				obsTargetFilter: "Цель",
				obsAllTargets: "Все цели",
				obsIncludeTests: "Включать тесты подключения",
				obsRefresh: "Обновить",
				obsRefreshing: "Обновление…",
				obsExportJsonl: "Экспорт JSONL",
				obsExportCsv: "Экспорт CSV",
				obsMetricCount: "Поиски",
				obsMetricSuccess: "Доля успешных",
				obsMetricP95: "Задержка P95",
				obsMetricSources: "Среднее число источников",
				obsMetricSummary: "Покрытие сводками",
				obsMetricEmptySource: "Без источников",
				obsMetricEmptyAnswer: "Пустой ответ",
				obsMetricTruncated: "Обрезано",
				obsMetricTimeout: "Доля тайм-аутов",
				obsTrendErrors: "Ошибки",
				obsTargetRanking: "Рейтинг целей",
				obsEmpty: "Поисков пока нет",
				obsEmptyHint: "Запустите тест подключения с текущей конфигурацией или дождитесь следующего реального поиска.",
				obsEmptyFiltered: "Нет записей, соответствующих фильтрам",
				obsEmptyFilteredHint: "Измените период, цель или статус и повторите попытку.",
				obsClearFilters: "Сбросить фильтры",
				obsNoData: "Нет данных",
				obsTableTime: "Время",
				obsTableTarget: "Цель",
				obsTableQuery: "Запрос",
				obsTableDuration: "Длительность",
				obsTableSources: "Источники",
				obsTableSummary: "Сводки",
				obsTableStatus: "Статус",
				obsTableErrors: "Ошибки",
				obsStatusOk: "Успешно",
				obsStatusFail: "Ошибка",
				obsFilterStatus: "Статус",
				obsAllStatuses: "Все статусы",
				obsFilterQuery: "Запрос",
				obsFilterQueryHint: "Фильтр по запросу; Enter для применения",
				obsLoadMore: "Загрузить ещё",
				obsLoadingMore: "Загрузка…",
				obsDetailsError: "Ошибка",
				obsDetailsSources: "Источники",
				obsDetailsKind: "Тип",
				obsDetailsAnswer: "Символов ответа",
				obsDetailsRecordId: "ID записи",
				obsDetailsSession: "Сессия",
				obsSourceSummary: "Сводка",
				obsSourceSnippet: "Фрагмент",
				obsSourceNoTitle: "Без заголовка",
				obsSourceNoHost: "Без хоста",
				obsCopyJson: "Копировать JSON",
				obsCopied: "Скопировано",
				obsCopyFailed: "Не удалось скопировать",
				obsDataManagement: "Управление данными",
				obsClearHint: "Очистка удалит все записи наблюдений без возможности отмены. Введите DELETE для подтверждения.",
				obsClearPlaceholder: "Введите DELETE",
				obsClear: "Очистить данные наблюдений",
				obsClearing: "Очистка…",
				obsCleared: "Удалено записей: {count}",
				obsRecordsCaption: "Записи поиска",
				obsTrend: "Динамика",
				obsTrendSuccess: "Доля успешных",
				obsTrendP95: "Задержка P95",
				obsTrendAria: "По {buckets} интервалам доля успешных {min}–{max}",
				obsApplyFilters: "Применить",
				obsDetailsQuery: "Запрос",
				obsAnswerEmpty: "В этой записи нет текста ответа",
				obsRange_today: "Сегодня",
				obsRange_week: "На этой неделе",
				obsRange_month: "В этом месяце",
				obsRange_quarter: "В этом квартале",
				obsRange_year: "В этом году",
				obsImport: "Импортировать историю поиска",
				obsImportHint: "Сканирует локальные журналы сессий и добавляет записи web_search старых версий; повторный запуск добавляет только новые.",
				obsImporting: "Импорт…",
				obsImportProgress: "Импорт {done}/{total}",
				obsStorage: "Состояние базы",
				obsStorageSize: "Размер базы",
				obsStorageRows: "Записи",
				obsStorageSources: "Строки источников",
				obsStorageRange: "Диапазон записей",
				obsHostRanking: "Домены источников",
				obsHostDomain: "Домен",
				obsHostSources: "Источники",
				obsErrorRanking: "Распределение ошибок",
				obsErrorCode: "Код ошибки",
				obsErrorCount: "Количество",
				obsErrorLastMessage: "Последнее сообщение",
				obsAllErrorCodes: "Все коды",
				obsErrorFilter: "Код ошибки",
				obsImportDone: "Проверено сессий: {sessions}, импортировано: {imported} (цель распознана: {identified}), обновлено: {updated}, уже есть: {skipped}, вне диапазона: {filtered}",
				obsImportSqlite: "Журналы сессий JSONL не найдены: профиль хранит сессии в SQLite (sessions.sqlite), а импорт истории читает только журналы JSONL.",
				obsRange_24h: "24 часа",
				obsRange_7d: "7 дней",
				obsRange_30d: "30 дней",
				obsRangeSince: "С {date}",
				obsCalendarPrev: "Предыдущий месяц",
				obsCalendarNext: "Следующий месяц",
				obsRangeUntilNow: "До сейчас",
				obsRangePickEnd: "Выберите дату окончания",
				obsPrevPage: "Предыдущая страница",
				obsNextPage: "Следующая страница",
				obsPageNumber: "Страница {page}",
				obsPageSize: "{size} на странице",
				obsPageJump: "Перейти на",
				obsPageUnit: "страница",
				obsPageSizeLabel: "Строк на странице",
				obsImportRange: "Диапазон импорта",
				obsHistoricalTarget: "История",
				sidebarTitle: "Веб-поиск",
				cardSummary: "Мультипротокольный веб-поиск: настройка провайдеров и ключей и наблюдение за поиском (полный раздел в левой панели «Веб-поиск»).",
				cardEntryTitle: "Настройки и наблюдение веб-поиска",
				cardEntryDesc: "Настройки и наблюдение перенесены в отдельную панель «Веб-поиск» в левой боковой панели: более широкое рабочее пространство, наглядные карточки провайдеров и аналитика в реальном времени.",
				cardOpenConfig: "Открыть настройки",
				cardOpenObs: "Открыть мониторинг",
				cardPinHint: "Пункт боковой панели закреплён по умолчанию; если он скрыт в «Ещё», его можно закрепить снова в меню «Ещё». Кнопки выше открывают нужную страницу напрямую.",
				navGroupSearch: "Поиск",
				navGroupObs: "Наблюдение",
				navConfig: "Настройки поиска",
				navOverview: "Обзор",
				navRecords: "Записи",
				configIntro: "Выберите бэкенд по способу поиска, протоколу и провайдеру. Пустые поля используют значения по умолчанию; сохранение действует сразу, без перезапуска.",
				overviewIntro: "Успешность, задержка, качество источников и тренды поиска. Нажмите на строку рейтинга, чтобы открыть соответствующие записи.",
				recordsIntro: "Фильтруйте поиск по статусу, коду ошибки или запросу. Раскройте строку, чтобы увидеть ответ и источники.",
				dataIntro: "Проверка объёма локальной базы наблюдений, импорт истории из логов сессий, экспорт данных или полная очистка записей.",
				activeSource: "Активный источник",
				keyConfiguredShort: "Ключ задан",
				keyMissingShort: "Ключ не найден",
				shapeInProtocolDesc: "Добавляет инструмент поиска в запросы модели — модель сама решает, когда искать при ответе.",
				shapeStandaloneDesc: "Напрямую вызывает отдельный API поиска и возвращает структурированные источники без диалогового хода модели.",
				activeBadge: "Активен",
				savedTargetBadge: "Настроено",
				docsLink: "Документация",
				basicSection: "Основные параметры",
				basicSectionDesc: "Endpoint, модель и число результатов. Оставьте пустым для значения по умолчанию.",
				credentialSection: "Учётные данные и API-ключ",
				credentialSectionDesc: "Ключи разрешаются по именам ссылок (служба учётных данных / переменные окружения), либо вставьте новый ключ в защищённое хранилище — не в файл конфигурации.",
				refChainLabel: "Цепочка ссылок",
				toggleKeyVisibility: "Показать / скрыть ключ",
				testUsesNewKey: "Тест использует введённый новый ключ (ещё не сохранён)",
				advancedDesc: "Имя инструмента, фильтры доменов, свежесть, длина сниппетов, параметры рассуждений и маппинг ответа для тонкой настройки.",
				advancedCount: "{count} полей",
				advancedConfigured: "{count} задано",
				browsingOther: "Вы просматриваете другую комбинацию — она ещё не активна. Сейчас активен «{active}». Нажмите «Сохранить», чтобы переключиться.",
				backToActive: "К активной",
				allSaved: "Всё сохранено",
				saveSuccess: "Сохранено и активно",
				fixInvalidBeforeSave: "Исправьте выделенные поля перед сохранением",
				openObsShortcut: "Смотреть статистику",
				qualityMetricsTitle: "Качество источников и ответов",
				metricTargetsSub: "По {count} целям (target)",
				metricSuccessSub: "{ok}/{total} успешно",
				metricSourcesSub: "Среднее источников за вызов",
				clickRowHint: "Нажмите строку для просмотра записей",
				noErrorsTitle: "Ошибок не записано",
				noErrorsHint: "Все поисковые запросы по текущему фильтру успешны.",
				clearSearch: "Очистить запрос",
				obsTotalCount: "Всего: {count}",
				obsAnswerTitle: "Текст ответа",
				obsExportTitle: "Экспорт наблюдений",
				obsExportDesc: "Экспортирует все записи, соответствующие текущему диапазону, target и настройке тестовых вызовов, без ограничений пагинации.",
				obsError: "Ошибка запроса",
				obsRetry: "Повторить"
			},
			pt: {
				description: "Pesquisa web multiprotocolo: integrada ao protocolo (Chat Completions / Responses / Anthropic Messages) e pesquisa autônoma, selecionada por fornecedor.",
				loading: "Lendo a configuração…",
				loadFailed: "Não foi possível ler a configuração; tente novamente quando o serviço do plugin estiver disponível.",
				unsaved: "Não salvo",
				save: "Salvar",
				saving: "Salvando…",
				discard: "Descartar alterações",
				shape: "Tipo de pesquisa",
				shapeInProtocol: "Pesquisa integrada ao protocolo",
				shapeStandalone: "Pesquisa autônoma",
				protocol: "Protocolo",
				vendor: "Fornecedor",
				advanced: "Opções avançadas",
				fieldPlaceholder: "Vazio usa o padrão",
				unsupported: "Não suportado",
				full: "Completo",
				degraded: "Degradado",
				custom: "Personalizado",
				unsupportedVendors: "Combinações não conectadas nesta compilação (o fornecedor ainda pode funcionar em outro protocolo)",
				customNotice: "Endpoints personalizados são de sua responsabilidade; teste após salvar.",
				fillFromTemplate: "Preencher a partir de um template (referência)",
				templateFillHint: "Escolher um template apenas preenche os campos abaixo; o template não é salvo e o seletor é redefinido após o uso.",
				templatePlaceholder: "Escolher um template…",
				templateUsed: "Último usado: {name}",
				templateOverwrite: "«{name}» substituirá a configuração atual (incluindo valores salvos)",
				templateApply: "Aplicar template",
				templateCancel: "Cancelar",
				resetToSaved: "Restaurar a configuração salva",
				test: "Testar conexão",
				testing: "Testando…",
				testOk: "Conectado",
				testFailed: "Falha no teste",
				testSources: "fontes",
				testDegraded: "degradada",
				testNoSourcesByDesign: "esta combinação não retorna fontes",
				testNoSourcesPartial: "sem fontes: a pesquisa pode não ter sido executada ou não havia página citável",
				testNoSourcesFull: "nenhuma fonte retornada; verifique o nome da ferramenta e o endpoint",
				modelLockedHint: "Esta combinação só suporta este modelo; não pode ser alterado.",
				apiKey: "Chave de API",
				apiKeyHint: "Armazenada somente para escrita pelo serviço de credenciais (~/.dsh/.credentials.yaml), nunca no arquivo de configuração. Deixe em branco para manter a chave atual.",
				apiKeySet: "Chave configurada",
				apiKeyUnset: "Sem chave",
				apiKeyByReference: "Depende da referência de credencial",
				invalidPositive: "Informe um inteiro positivo ou deixe em branco para o padrão.",
				invalidRange: "Informe um inteiro de 1 a {max} ou deixe em branco para o padrão.",
				invalidRefName: "Informe um nome de referência de credencial válido (letra ou sublinhado no início; apenas letras, dígitos e sublinhados).",
				invalidJson: "Informe um objeto JSON ou deixe em branco para omitir.",
				protocolChat: "Chat Completions",
				protocolResponses: "Responses",
				protocolAnthropic: "Anthropic Messages",
				protocolSearch: "Pesquisa autônoma",
				vendorDeepseek: "DeepSeek",
				vendorKimi: "Kimi",
				vendorZhipu: "Zhipu",
				vendorQwen: "Qwen",
				vendorOpenai: "OpenAI",
				vendorAnthropic: "Anthropic",
				vendorOpenrouter: "OpenRouter",
				vendorMinimax: "MiniMax",
				vendorCustom: "Personalizado",
				opt_thinking_default: "default (seguir o modelo)",
				opt_thinking_disabled: "disabled (pensamento desligado, mais rápido)",
				opt_effort_empty: "não enviado (seguir o modelo)",
				opt_effort_low: "low (baixo)",
				opt_effort_medium: "medium (médio)",
				opt_effort_high: "high (alto)",
				opt_effort_xhigh: "xhigh (muito alto)",
				opt_effort_max: "max (máximo)",
				opt_searchEngine_search_std: "search_std (Zhipu básico)",
				opt_searchEngine_search_pro: "search_pro (Zhipu avançado)",
				opt_searchEngine_search_pro_sogou: "search_pro_sogou (Sogou)",
				opt_searchEngine_search_pro_quark: "search_pro_quark (Quark)",
				opt_searchRecencyFilter_noLimit: "Sem limite",
				opt_searchRecencyFilter_oneDay: "Último dia",
				opt_searchRecencyFilter_oneWeek: "Última semana",
				opt_searchRecencyFilter_oneMonth: "Último mês",
				opt_searchRecencyFilter_oneYear: "Último ano",
				opt_contentSize_medium: "medium (resumo)",
				opt_contentSize_high: "high (detalhado)",
				opt_searchStrategy_turbo: "turbo (mais rápido)",
				opt_searchStrategy_max: "max (profundo)",
				opt_searchStrategy_agent: "agent (agente)",
				opt_searchStrategy_agent_max: "agent_max (agente + profundo)",
				opt_freshness_empty: "não enviado",
				opt_freshness_noLimit: "Sem limite",
				opt_freshness_oneDay: "Último dia",
				opt_freshness_oneWeek: "Última semana",
				opt_freshness_oneMonth: "Último mês",
				opt_freshness_oneYear: "Último ano",
				opt_searchContextSize_low: "low (pouco)",
				opt_searchContextSize_medium: "medium (equilibrado)",
				opt_searchContextSize_high: "high (mais)",
				opt_externalWebAccess_empty: "seguir o padrão do endpoint (ativado)",
				opt_externalWebAccess_true: "true (web ao vivo)",
				opt_externalWebAccess_false: "false (somente cache/índice)",
				opt_returnTokenBudget_empty: "não enviado",
				opt_returnTokenBudget_default: "default (orçamento padrão)",
				opt_returnTokenBudget_unlimited: "unlimited (sem limite)",
				opt_responseInclusion_empty: "padrão (full)",
				opt_responseInclusion_full: "full (retornar todos os blocos)",
				opt_responseInclusion_excluded: "excluded (omitir blocos já consumidos)",
				hint_baseURL: "Prefixo do endpoint: oficial ou um gateway próprio. Vazio usa o padrão da combinação; os caminhos de protocolo são anexados pelo plugin, então não repita /responses aqui.",
				hint_apiKeyEnv: "Referência de credencial: o nome da chave no serviço de credenciais ou no ambiente. Vazio usa a cadeia padrão da combinação (ex.: ZAI_CODING_CN_API_KEY e depois ZHIPU_API_KEY).",
				hint_requestTimeoutMs: "Tempo limite local de uma busca. Ao expirar, é registrado como WEB_PROVIDER_TIMEOUT em vez de aguardar o orçamento da ferramenta; vazio usa 25000 e o teste de conexão 60000.",
				hint_model: "Nome do modelo; ele deve existir neste endpoint e suportar busca integrada. Vazio usa o padrão da combinação; um modelo sem suporte a busca nunca pesquisará.",
				hint_maxOutputTokens: "Limite de saída de um turno de pesquisa (raciocínio + ferramentas + resposta). É um teto, não uma reserva; um valor muito baixo trunca o turno e corta rodadas de pesquisa.",
				hint_toolType: "Nome da ferramenta de pesquisa declarada em tools[]. O padrão segue o fornecedor; escolha uma grafia conhecida na lista ou digite um nome específico do gateway. Um nome errado significa que nenhum bloco de pesquisa aparece.",
				hint_includeSources: "Solicitar a lista completa de fontes (include). Em endpoints oficiais da OpenAI o campo é somente include; sem ele restam apenas anotações de citação. Desative para gateways que o rejeitam.",
				hint_reasoningEffort: "Nível de raciocínio (reasoning.effort). O conjunto varia por modelo; um nível não suportado retorna 400 e o plugin tenta de novo sem ele. Vazio não envia nada.",
				hint_searchContextSize: "Quanto contexto de pesquisa chega ao modelo: low economiza tokens, medium equilibra, high é mais completo. Afeta latência e custo, não o número de fontes.",
				hint_allowedDomains: "Apenas resultados destes domínios, separados por vírgulas, sem esquema. A OpenAI limita a 100; é mutuamente exclusivo com blockedDomains (a Anthropic retorna 400; o plugin envia allowed primeiro).",
				hint_blockedDomains: "Bloquear estes domínios, separados por vírgulas, sem esquema. Mutuamente exclusivo com allowedDomains; o suporte varia e gateways não compatíveis o ignoram.",
				hint_excludedDomains: "Excluir estes domínios (OpenRouter). Alguns mecanismos o tratam como exclusivo com allowedDomains: a Exa aceita ambos, outros podem retornar 400.",
				hint_userLocation: "Código de país de duas letras (ex.: US) para viés geográfico. Alguns endpoints suportam, outros ignoram; a Anthropic também aceita cidade/fuso horário, aqui só o país é exposto.",
				hint_maxUses: "Máximo de chamadas à ferramenta de pesquisa por requisição. Ao atingir, o endpoint retorna erro em vez de pesquisar, limitando custo e latência.",
				hint_thinking: "default segue o modelo; disabled desliga o pensamento (mais rápido e barato). Alguns modelos sempre pensam e retornam 400 para disabled; o plugin tenta de novo sem a opção.",
				hint_effort: "Nível output_config.effort da Anthropic. Os níveis suportados variam por modelo; um nível rejeitado é tentado de novo sem ele. Vazio não envia nada.",
				hint_searchEngine: "Mecanismo de busca Zhipu; preço e capacidade diferem: std básico, pro avançado, sogou e quark têm suas próprias cotas e limites.",
				hint_searchEngineCustom: "O valor do mecanismo é definido pelo gateway. Grafias comuns estão listadas (Zhipu search_std / search_pro, OpenRouter auto / exa / perplexity, searxng / google / bing próprios); digite qualquer outro valor. No template Zhipu, um valor vazio envia search_std (a API exige); os demais templates não usam este parâmetro.",
				hint_count: "Número de resultados: 1-50 para Zhipu e DeepSeek, 1-20 para Kimi (valores acima são limitados). Um maxResults da requisição tem precedência; o valor configurado só se aplica quando a requisição o omite. É independente do número de entradas do resumo.",
				hint_searchRecencyFilter: "Apenas páginas publicadas nesta janela. Janelas mais estreitas reduzem a cobertura, mas melhoram consultas sensíveis à atualidade.",
				hint_contentSize: "Tamanho do trecho: medium economiza tokens, high retorna mais detalhes a um preço maior.",
				hint_searchDomainFilter: "Restringir os domínios de origem, separados por vírgulas, sem esquema. Vazio significa sem restrição; mecanismos não compatíveis o ignoram.",
				hint_requireSearch: "Recusar responder sem resultados de pesquisa, mantendo o embasamento. Desligado por padrão; quando ligado, um conjunto vazio falha em vez de responder com o conhecimento do modelo.",
				hint_searchPrompt: "Prompt de fusão de resultados que controla como o conteúdo da pesquisa é integrado. Vazio usa o padrão oficial.",
				hint_searchStrategy: "Estratégia de pesquisa do Qwen: turbo a mais rápida, max a mais profunda, agent/agent_max agêntica. As mais profundas são mais lentas e caras.",
				hint_forcedSearch: "Forçar uma pesquisa mesmo quando o modelo a considera desnecessária. Use para solicitações que precisam estar online.",
				hint_freshness: "Apenas resultados dentro desta janela (Qwen). Vazio significa sem restrição; é o equivalente do Qwen à recência do Zhipu.",
				hint_assignedSiteList: "Restringir a estes sites, separados por vírgulas (Qwen). Vazio significa sem restrição; semelhante ao filtro de domínios do Zhipu.",
				hint_searchExtension: "Parâmetro de extensão de pesquisa do Qwen, repassado como está. Vazio o omite; consulte a documentação do Qwen para valores aceitos.",
				hint_promptIntervene: "Parâmetro de intervenção no prompt do Qwen, repassado como está. Vazio o omite; não altere sem conhecer a semântica.",
				hint_engine: "Mecanismo de pesquisa do OpenRouter: auto (nativo quando disponível, senão Exa), native (integrado do fornecedor) ou exa/firecrawl/parallel/perplexity. Os mecanismos diferem em preço e capacidade.",
				hint_mode: "Modo específico do mecanismo: Exa instant/fast/auto/deep-lite/deep/deep-reasoning, Parallel turbo/fast/basic/advanced. Vazio usa o padrão do mecanismo.",
				hint_maxCharacters: "Limite de caracteres por resultado. Tem precedência sobre searchContextSize quando ambos são definidos; vazio deixa o mecanismo escolher.",
				hint_externalWebAccess: "Se busca páginas ao vivo: vazio segue o padrão do endpoint (ativado); false usa apenas cache/índice, útil para execuções reproduzíveis ou com restrições de conformidade.",
				hint_returnTokenBudget: "Orçamento de conteúdo por execução de pesquisa: default padrão, unlimited sem limite (mais lento e caro). Somente modelos de raciocínio GPT-5+.",
				hint_searchContentTypes: "Tipos de resultado a solicitar, separados por vírgulas: text e image. Incluir image também retorna resultados de imagem e ativa o número e a legenda de imagens.",
				hint_imageMaxResults: "Número de resultados de imagem. 0 ou vazio desativa a busca de imagens; aplica-se apenas quando searchContentTypes inclui image.",
				hint_imageCaption: "Pedir descrições curtas das imagens. Ajuda a filtrar e exibir, com resposta um pouco maior.",
				hint_responseInclusion: "Como os blocos de pesquisa aparecem: full retorna tudo, excluded omite blocos já consumidos pela execução de código para economizar tokens de saída. Somente web_search_20260318+.",
				hint_xSearch: "Parâmetros de pesquisa do X/Twitter do OpenRouter e xAI como objeto JSON, ex.: {\"allowed_x_handles\":[\"OpenRouterAI\"]}. Vazio o desativa.",
				hint_maxResults: "Resultados por pesquisa (OpenRouter 1-25, alguns mecanismos 1-20). Combine com maxTotalResults para limitar custo e contexto.",
				hint_maxTotalResults: "Limite acumulado de resultados em todas as pesquisas de uma requisição. Ao atingir, o endpoint instrui o modelo a parar de pesquisar.",
				hint_includeContent: "Retornar também o conteúdo da página. Isso aumenta muito o tamanho da resposta e o uso de tokens; mantenha desligado quando títulos e trechos bastarem. No template Zhipu fixa content_size em high; desligue para controlar o comprimento do trecho.",
				hint_digestEntries: "Quantos resultados o resumo de conteúdo inclui (1-20). Apenas molda o texto do resumo; as fontes não são truncadas. Vazio usa 8.",
				hint_digestSnippetChars: "Caracteres máximos por entrada do resumo (1-2000); trechos mais longos são truncados. Vazio usa 200.",
				hint_timeoutSeconds: "Tempo limite da requisição em segundos (Kimi 1-60). Um timeout faz a pesquisa falhar; aumente para consultas longas.",
				hint_oriQuestion: "Anexar a mensagem do usuário que originou esta pesquisa (espaços colapsados, cortada em 128 caracteres) para o DeepSeek ordenar por intenção. Omitida fora de uma sessão ou sem mensagem do usuário; somente templates DeepSeek.",
				hint_localization: "IP de localização para ranking geográfico. Apenas um IPv4/IPv6 válido é enviado; valores vazios ou malformados são omitidos.",
				hint_path: "Caminho da requisição relativo a baseURL. Obrigatório para gateways personalizados; fixado pelo protocolo nos destinos integrados.",
				hint_queryField: "Nome do campo de consulta no corpo. Vazio usa o padrão do template (Zhipu search_query, DeepSeek query, Kimi text_query).",
				hint_countField: "Nome do campo de quantidade no corpo. Vazio usa o padrão do template (count para Zhipu/DeepSeek, limit para Kimi).",
				hint_resultsPath: "Caminho com pontos até o array de resultados, ex.: data.items. Vazio usa o padrão do template (Zhipu search_result, DeepSeek results, Kimi search_results).",
				hint_urlField: "Nome do campo URL de cada resultado. Vazio usa o padrão do template (link para Zhipu, url nos demais).",
				hint_titleField: "Nome do campo de título de cada resultado. Vazio usa o padrão do template (title).",
				hint_snippetField: "Nome do campo de trecho de cada resultado. Vazio usa o padrão do template (content para Zhipu, snippet nos demais).",
				hint_dateField: "Nome do campo de data de cada resultado. Vazio significa que datas não são analisadas; defina apenas se a resposta as contiver.",
				hint_contentField: "Nome do campo de corpo longo de cada resultado. O corpo vira o resumo da fonte (máx. 2000 caracteres, omitido quando igual a snippet) e serve de fallback para o digest de content quando snippet está vazio; vazio = usa o campo summary.",
				field_baseURL: "Endpoint",
				field_apiKeyEnv: "Referência de credencial",
				field_requestTimeoutMs: "Tempo limite da solicitação (ms)",
				field_model: "Modelo",
				field_maxOutputTokens: "Limite de saída",
				field_count: "Número de resultados",
				field_maxUses: "Máx. de pesquisas",
				field_searchEngine: "Mecanismo de busca",
				field_searchRecencyFilter: "Atualidade",
				field_contentSize: "Tamanho do trecho",
				field_searchDomainFilter: "Filtro de domínios",
				field_requireSearch: "Exigir pesquisa",
				field_searchPrompt: "Prompt de pesquisa",
				field_reasoningEffort: "Intensidade de raciocínio",
				field_thinking: "Modo de pensamento",
				field_effort: "Nível de esforço",
				field_includeSources: "Solicitar todas as fontes",
				field_includeContent: "Incluir conteúdo",
				field_digestEntries: "Entradas do resumo",
				field_digestSnippetChars: "Caracteres por entrada",
				field_timeoutSeconds: "Tempo limite (s)",
				field_oriQuestion: "Pergunta original",
				field_localization: "IP de localização",
				field_path: "Caminho da requisição",
				field_template: "Template compatível",
				field_toolType: "Nome da ferramenta",
				field_queryField: "Campo de consulta",
				field_countField: "Campo de quantidade",
				field_resultsPath: "Caminho dos resultados",
				field_urlField: "Campo URL",
				field_titleField: "Campo de título",
				field_snippetField: "Campo de trecho",
				field_dateField: "Campo de data",
				field_contentField: "Campo de conteúdo",
				field_searchContextSize: "Tamanho do contexto de pesquisa",
				field_allowedDomains: "Domínios permitidos",
				field_blockedDomains: "Domínios bloqueados",
				field_excludedDomains: "Domínios excluídos",
				field_userLocation: "Localização do usuário",
				field_engine: "Mecanismo",
				field_mode: "Modo do mecanismo",
				field_maxCharacters: "Máx. de caracteres por resultado",
				field_externalWebAccess: "Acesso web ao vivo",
				field_returnTokenBudget: "Orçamento de tokens de retorno",
				field_searchContentTypes: "Tipos de conteúdo da pesquisa",
				field_imageMaxResults: "Máx. de resultados de imagem",
				field_imageCaption: "Legendas de imagem",
				field_responseInclusion: "Inclusão na resposta",
				field_xSearch: "Pesquisa no X (JSON)",
				field_maxResults: "Máx. de resultados",
				field_maxTotalResults: "Máx. de resultados totais",
				field_searchStrategy: "Estratégia de pesquisa",
				field_forcedSearch: "Forçar pesquisa",
				field_freshness: "Atualidade",
				field_assignedSiteList: "Sites atribuídos",
				field_searchExtension: "Extensão de pesquisa",
				field_promptIntervene: "Intervenção no prompt",
				tabNav: "Navegação do plugin",
				tabConfig: "Configuração",
				tabObservability: "Observação",
				obsOverview: "Visão geral",
				obsRecords: "Registros",
				obsRange: "Período",
				obsRange_all: "Tudo",
				obsTargetFilter: "Destino",
				obsAllTargets: "Todos os destinos",
				obsIncludeTests: "Incluir testes de conexão",
				obsRefresh: "Atualizar",
				obsRefreshing: "Atualizando…",
				obsExportJsonl: "Exportar JSONL",
				obsExportCsv: "Exportar CSV",
				obsMetricCount: "Pesquisas",
				obsMetricSuccess: "Taxa de sucesso",
				obsMetricP95: "Latência P95",
				obsMetricSources: "Média de fontes",
				obsMetricSummary: "Cobertura de resumos",
				obsMetricEmptySource: "Sem fontes",
				obsMetricEmptyAnswer: "Resposta vazia",
				obsMetricTruncated: "Truncado",
				obsMetricTimeout: "Taxa de tempo esgotado",
				obsTrendErrors: "Erros",
				obsTargetRanking: "Ranking por destino",
				obsEmpty: "Ainda não há pesquisas",
				obsEmptyHint: "Execute um teste de conexão com a configuração atual ou aguarde a próxima pesquisa real.",
				obsEmptyFiltered: "Nenhum registro corresponde a estes filtros",
				obsEmptyFilteredHint: "Ajuste o período, o destino ou o status e tente novamente.",
				obsClearFilters: "Limpar filtros",
				obsNoData: "Sem dados",
				obsTableTime: "Hora",
				obsTableTarget: "Destino",
				obsTableQuery: "Consulta",
				obsTableDuration: "Duração",
				obsTableSources: "Fontes",
				obsTableSummary: "Resumos",
				obsTableStatus: "Status",
				obsTableErrors: "Erros",
				obsStatusOk: "Sucesso",
				obsStatusFail: "Falhou",
				obsFilterStatus: "Status",
				obsAllStatuses: "Todos os status",
				obsFilterQuery: "Consulta",
				obsFilterQueryHint: "Filtre por consulta; Enter para aplicar",
				obsLoadMore: "Carregar mais",
				obsLoadingMore: "Carregando…",
				obsDetailsError: "Erro",
				obsDetailsSources: "Fontes",
				obsDetailsKind: "Tipo",
				obsDetailsAnswer: "Caracteres da resposta",
				obsDetailsRecordId: "ID do registro",
				obsDetailsSession: "Sessão",
				obsSourceSummary: "Resumo",
				obsSourceSnippet: "Trecho",
				obsSourceNoTitle: "Sem título",
				obsSourceNoHost: "Sem host",
				obsCopyJson: "Copiar JSON",
				obsCopied: "Copiado",
				obsCopyFailed: "Falha ao copiar",
				obsDataManagement: "Gerenciamento de dados",
				obsClearHint: "Limpar exclui todos os registros de observação e não pode ser desfeito. Digite DELETE para confirmar.",
				obsClearPlaceholder: "Digite DELETE",
				obsClear: "Limpar dados de observação",
				obsClearing: "Limpando…",
				obsCleared: "{count} registros limpos",
				obsRecordsCaption: "Registros de pesquisa",
				obsTrend: "Tendência",
				obsTrendSuccess: "Taxa de sucesso",
				obsTrendP95: "Latência P95",
				obsTrendAria: "Em {buckets} intervalos, taxa de sucesso {min}–{max}",
				obsApplyFilters: "Aplicar",
				obsDetailsQuery: "Consulta",
				obsAnswerEmpty: "Este registro não tem texto de resposta",
				obsRange_today: "Hoje",
				obsRange_week: "Esta semana",
				obsRange_month: "Este mês",
				obsRange_quarter: "Este trimestre",
				obsRange_year: "Este ano",
				obsImport: "Importar histórico de pesquisas",
				obsImportHint: "Varre os logs de sessão locais para recuperar pesquisas web_search de versões anteriores; repetir adiciona apenas as novas.",
				obsImporting: "Importando…",
				obsImportProgress: "Importando {done}/{total}",
				obsStorage: "Estado do banco",
				obsStorageSize: "Tamanho do banco",
				obsStorageRows: "Registros",
				obsStorageSources: "Linhas de fontes",
				obsStorageRange: "Intervalo de registros",
				obsHostRanking: "Domínios de fontes",
				obsHostDomain: "Domínio",
				obsHostSources: "Fontes",
				obsErrorRanking: "Distribuição de erros",
				obsErrorCode: "Código de erro",
				obsErrorCount: "Ocorrências",
				obsErrorLastMessage: "Última mensagem",
				obsAllErrorCodes: "Todos os códigos",
				obsErrorFilter: "Código de erro",
				obsImportDone: "{sessions} sessões verificadas, {imported} importadas (destino identificado em {identified}), {updated} atualizadas, já existentes {skipped}, fora do intervalo {filtered}",
				obsImportSqlite: "Nenhum log de sessão JSONL encontrado: este perfil armazena sessões em SQLite (sessions.sqlite) e a importação histórica lê apenas logs JSONL.",
				obsRange_24h: "24 horas",
				obsRange_7d: "7 dias",
				obsRange_30d: "30 dias",
				obsRangeSince: "Desde {date}",
				obsCalendarPrev: "Mês anterior",
				obsCalendarNext: "Próximo mês",
				obsRangeUntilNow: "Até agora",
				obsRangePickEnd: "Escolha uma data final",
				obsPrevPage: "Página anterior",
				obsNextPage: "Próxima página",
				obsPageNumber: "Página {page}",
				obsPageSize: "{size} por página",
				obsPageJump: "Ir para",
				obsPageUnit: "página",
				obsPageSizeLabel: "Linhas por página",
				obsImportRange: "Intervalo de importação",
				obsHistoricalTarget: "Histórico",
				sidebarTitle: "Pesquisa na web",
				cardSummary: "Pesquisa na web multiprotocolo: configure provedores e chaves e acompanhe a observabilidade (área completa na barra lateral «Pesquisa na web»).",
				cardEntryTitle: "Configurações e observabilidade da pesquisa",
				cardEntryDesc: "As configurações e a observabilidade agora ficam no painel dedicado «Pesquisa na web» na barra lateral esquerda: área mais ampla, cartões de provedores mais claros e análises ao vivo.",
				cardOpenConfig: "Abrir configurações",
				cardOpenObs: "Abrir observabilidade",
				cardPinHint: "A entrada da barra lateral fica fixada por padrão; se estiver em «Mais», você pode fixá-la novamente nesse menu. Os botões acima abrem cada página diretamente.",
				navGroupSearch: "Busca",
				navGroupObs: "Observabilidade",
				navConfig: "Configurações",
				navOverview: "Visão geral",
				navRecords: "Registros",
				configIntro: "Escolha o backend por forma de busca, protocolo e provedor. Campos vazios usam os padrões; salvar tem efeito imediato, sem reiniciar.",
				overviewIntro: "Taxa de sucesso, latência, qualidade das fontes e tendências. Clique em uma linha do ranking para ver os registros correspondentes.",
				recordsIntro: "Filtre buscas por status, código de erro ou termo. Expanda uma linha para ler a resposta e as fontes.",
				dataIntro: "Veja o uso do armazenamento local, importe buscas antigas das sessões, exporte dados ou apague as observações permanentemente.",
				activeSource: "Fonte ativa",
				keyConfiguredShort: "Chave configurada",
				keyMissingShort: "Sem chave",
				shapeInProtocolDesc: "Anexa uma ferramenta de busca às requisições do modelo para que ele busque enquanto responde.",
				shapeStandaloneDesc: "Chama diretamente uma API de busca independente e retorna fontes estruturadas, sem rodada de modelo.",
				activeBadge: "Em uso",
				savedTargetBadge: "Configurado",
				docsLink: "Documentação",
				basicSection: "Parâmetros básicos",
				basicSectionDesc: "Endpoint, modelo e número de resultados. Deixe em branco para usar o padrão oficial.",
				credentialSection: "Credenciais e chave de API",
				credentialSectionDesc: "Resolve chaves por referências de credenciais (serviço de credenciais / variáveis de ambiente) ou cole uma nova chave para guardá-la no cofre — nunca no arquivo de configuração.",
				refChainLabel: "Cadeia de credenciais",
				toggleKeyVisibility: "Mostrar / ocultar chave",
				testUsesNewKey: "O teste usa a nova chave digitada (ainda não salva)",
				advancedDesc: "Nome da ferramenta, filtros de domínio, recência, tamanho do resumo, parâmetros de raciocínio e mapeamento de resposta.",
				advancedCount: "{count} campos",
				advancedConfigured: "{count} definidos",
				browsingOther: "Você está vendo outra combinação — ainda não está ativa. O backend ativo é «{active}». Salve para mudar para ela.",
				backToActive: "Voltar à ativa",
				allSaved: "Tudo salvo",
				saveSuccess: "Salvo e ativo",
				fixInvalidBeforeSave: "Corrija os campos marcados antes de salvar",
				openObsShortcut: "Ver observabilidade",
				qualityMetricsTitle: "Qualidade das fontes e respostas",
				metricTargetsSub: "{count} targets distintos",
				metricSuccessSub: "{ok}/{total} com sucesso",
				metricSourcesSub: "Média de fontes por chamada",
				clickRowHint: "Clique na linha para ver os registros",
				noErrorsTitle: "Sem falhas registradas",
				noErrorsHint: "Todas as buscas no filtro atual foram concluídas com sucesso.",
				clearSearch: "Limpar termo",
				obsTotalCount: "{count} registros",
				obsAnswerTitle: "Texto da resposta",
				obsExportTitle: "Exportar observações",
				obsExportDesc: "Exporta todos os registros que correspondem ao período, target e inclusão de testes atuais, sem limite de paginação.",
				obsError: "Falha na solicitação",
				obsRetry: "Tentar novamente"
			}
		};
		//#endregion
		//#region src/client/index.tsx
		/**
		* dsh-web-search-diy — Client 入口。
		*
		* 注册三处 UI：
		*   1. `sidebar.panellist`（id `dsh-web-search-diy`）：主界面左侧栏入口，点击直接打开本插件面板；
		*   2. `main`（key `dsh-web-search-diy`）：整页工作台（搜索设置 / 观测概览 / 搜索记录 / 数据管理），
		*      不再挤在插件详情页狭窄的表单列里；
		*   3. `plugins.bundle.config`（key `dsh-web-search-diy`）：插件详情页「设置」里的入口卡片，
		*      提供「打开设置」「打开观测」一键跳转；宿主缺少 `layout.selectPanel` 时回退为内嵌完整工作台。
		*
		* 所有槽位与样式副作用都在 `apply()` 内通过 `ctx.effect` 注册；模块体只声明常量与函数。
		*
		* @module dsh-web-search-diy/client
		*/
		/** Service dependencies: the slot registry and the locale service. */
		const inject = ["slots", "locale"];
		/**
		* Apply the client half: styles, dictionaries and the three slot registrations.
		*
		* `layout` is intentionally not in `inject` so its absence never blocks slot
		* registration. It is read via `ctx.get("layout")` — direct `ctx.layout` access
		* throws `cannot get property "layout" without inject` under the host loader's
		* context proxy. Any navigation failure returns `false` so the Plugins-page card
		* falls back to the inline workspace instead of dead-clicking.
		*/
		function apply(ctx) {
			ctx.effect(() => {
				injectStyles();
			}, `${ID}: page stylesheet`);
			ctx.effect(() => ctx.locale.register(NS, ALL_LOCALES), `${ID}: dictionaries`);
			const t = ctx.locale.bind(NS);
			const openPanel = (view) => {
				try {
					const layout = typeof ctx.get === "function" ? ctx.get("layout") : ctx.layout;
					if (layout === null || layout === void 0 || typeof layout.selectPanel !== "function") return false;
					requestWorkspaceView(view);
					layout.selectPanel(ID);
					return true;
				} catch {
					return false;
				}
			};
			ctx.effect(() => {
				ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
					name: "sidebar.panellist",
					id: ID,
					order: 60,
					locale: NS,
					label: () => t("sidebarTitle")
				}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelIcon, {
					size: props.size ?? 16,
					active: props.active
				})));
			}, `${ID}: sidebar.panellist registration`);
			ctx.effect(() => {
				ctx.slots.inject("main", () => ctx.slots.register({
					name: "main",
					key: ID,
					locale: NS
				}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkspacePage, { t: props.t })));
			}, `${ID}: main registration`);
			ctx.effect(() => {
				ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
					name: "plugins.bundle.config",
					key: ID,
					locale: NS
				}, (props) => props.view === "summary" ? props.t("cardSummary") : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardPage, {
					t: props.t,
					openPanel
				})));
			}, `${ID}: plugins.bundle.config registration`);
		}
		//#endregion
		exports.ID = ID;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map