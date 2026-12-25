/**
 * Host 配置端点：`/api/web-search-diy/config` 的 GET / POST。
 *
 * GET 下发完整 catalog，Client 不再自带厂商默认值。POST 只接受当前 target 声明的
 * 字段；API key 只经凭据面写入。
 *
 * @module dsh-web-search-diy/endpoint
 */
import { credentialRef, isCredentialRefName } from "@deepseek-ai/dsh-credentials";
import type { Context } from "@deepseek-ai/cordis";
import { ALL_TARGETS, capabilityOf, DEFAULT_TARGET, SHAPE_DEFAULT_TARGETS, VENDORS, type Capability, type TargetId } from "./catalog.ts";
import type { CatalogSnapshotEntry, ConfigSnapshot } from "./contract.ts";
import {
	buildConfigPatch,
	CONFIG_VERSION,
	hasCredential,
	readConfigDocument,
	saveConfig,
	selectDefaultTarget,
	specsOf
} from "./config.ts";
import { resolveOptions, selectedTargetOf } from "./options.ts";
import { DiySearchProvider, type OutcomeListener } from "./provider.ts";

/** 最小 HTTP 请求形状：只包含本端点用到的成员。 */
export interface HttpRequestLike {
	readonly method?: string;
	/** 原始请求路径与查询串；观测端点用它读取筛选参数。 */
	readonly url?: string;
	on(event: "data", listener: (chunk: unknown) => void): void;
	on(event: "end", listener: () => void): void;
	on(event: "error", listener: (error: unknown) => void): void;
}

/** 最小 HTTP 响应形状：只包含本端点用到的成员。 */
export interface HttpResponseLike {
	writeHead(status: number, headers: Record<string, string | number>): void;
	end(body: string): void;
}

/** `webServer` 服务中本插件用到的部分。 */
export interface WebServerLike {
	register(route: {
		kind: "exact";
		path: string;
		handler: (req: HttpRequestLike, res: HttpResponseLike) => void | Promise<void>;
	}): () => void;
}

/** 配置请求体上限：表单 JSON 远小于此值，超限说明不是本端点该收的请求。 */
const MAX_JSON_BODY_BYTES = 1024 * 1024;

/** 请求体超过上限；调用方据此返回 413 而不是“不是合法 JSON”。 */
export class BodyTooLargeError extends Error {
	readonly status = 413;
}

/** 读取 JSON 请求体，超过 {@link MAX_JSON_BODY_BYTES} 时拒绝。 */
export function readJsonBody(req: HttpRequestLike): Promise<unknown> {
	return new Promise((resolve, reject) => {
		let raw = "";
		let bytes = 0;
		let settled = false;
		const fail = (error: unknown): void => {
			if (settled) return;
			settled = true;
			reject(error);
		};
		req.on("data", (chunk) => {
			if (settled) return;
			/** 表单与 Node 的 HTTP 块都可能是 Buffer；按字节而不是字符数累计。 */
			const text = typeof chunk === "string" ? chunk : Buffer.isBuffer(chunk) ? chunk.toString("utf8") : String(chunk);
			bytes += Buffer.byteLength(text);
			if (bytes > MAX_JSON_BODY_BYTES) {
				fail(new BodyTooLargeError(`request body exceeds ${MAX_JSON_BODY_BYTES} bytes`));
				return;
			}
			raw += text;
		});
		req.on("end", () => {
			if (settled) return;
			settled = true;
			try {
				resolve(raw.length > 0 ? JSON.parse(raw) : {});
			} catch (error) {
				reject(error);
			}
		});
		req.on("error", (error) => {
			fail(error);
		});
	});
}

/** 统一 JSON 响应。 */
export function sendJson(res: HttpResponseLike, status: number, body: unknown): void {
	const payload = JSON.stringify(body);
	res.writeHead(status, {
		"Content-Type": "application/json; charset=utf-8",
		"Content-Length": Buffer.byteLength(payload),
		/** 配置与选择每次都从磁盘读取，缓存会让设置页展示过时状态。 */
		"Cache-Control": "no-store"
	});
	res.end(payload);
}

/**
 * 读取 JSON 对象请求体。
 *
 * 失败时已经发送 413/400 响应并返回 undefined，调用方直接返回即可。
 *
 * @param req - HTTP 请求。
 * @param res - HTTP 响应。
 * @returns 请求体对象，或 undefined（响应已发送）。
 */
export async function readJsonObjectBody(req: HttpRequestLike, res: HttpResponseLike): Promise<Record<string, unknown> | undefined> {
	let body: unknown;
	try {
		body = await readJsonBody(req);
	} catch (error) {
		if (error instanceof BodyTooLargeError) {
			sendJson(res, 413, { error: "请求体过大" });
			return void 0;
		}
		sendJson(res, 400, { error: "请求体不是合法 JSON" });
		return void 0;
	}
	if (body === null || typeof body !== "object") {
		sendJson(res, 400, { error: "请求体必须是 JSON 对象" });
		return void 0;
	}
	return body as Record<string, unknown>;
}

/** 配置端点用到的凭据面（`set` 只写不读）。 */
interface CredentialsLike {
	set(ref: ReturnType<typeof credentialRef>, value: string): Promise<void>;
}

/** 下发给 Client 的 catalog 条目；形状由 `contract.ts` 与 Client 共享。 */
export function catalogPayload(): CatalogSnapshotEntry[] {
	return Object.values(ALL_TARGETS).map((capability) => ({
		id: capability.id,
		kind: capability.protocol === "search" ? "standalone" : "in-protocol",
		protocol: capability.protocol,
		vendor: capability.vendor,
		support: capability.support,
		reason: capability.reason ?? "",
		title: capability.title,
		docs: capability.docs ?? "",
		/** 展开成普通对象：`TargetDefaults` 是具名类型，不满足索引签名。 */
		defaults: { ...capability.defaults },
		fields: capability.fields,
		/** 字段值域随 catalog 下发：Client 的控件与即时校验都从这里派生。 */
		specs: specsOf(capability),
		modelLocked: capability.modelLocked === true,
		hints: capability.hints ?? {},
		...(capability.templates !== void 0 ? { templates: capability.templates } : {})
	}));
}

/**
 * 校验自定义 target 的必填项。
 *
 * @param capability - 目标能力。
 * @param merged - 合并后的桶（现有 + 本次 patch）。
 * @returns 错误文案，或 undefined。
 */
function validateCustom(capability: Capability, merged: Record<string, unknown>): string | undefined {
	if (capability.support !== "custom") return void 0;
	if (capability.protocol === "search") {
		/** `template` 只是填充动作，不落盘；实际请求由已保存的字段与内置默认决定。 */
		if (typeof merged.path !== "string" || merged.path.length === 0) return "自定义纯工具搜索必须填写 path";
		return void 0;
	}
	if (capability.protocol === "chat-completions") {
		if (typeof merged.chatVariant !== "string" || merged.chatVariant.length === 0) return "自定义 Chat 必须选择 chatVariant";
		return void 0;
	}
	/** Responses 与 Anthropic 的自定义实例靠 toolType 决定请求形状，缺了就会静默不搜索。 */
	if (typeof merged.toolType !== "string" || merged.toolType.length === 0) return `自定义 ${capability.protocol} 必须填写 toolType`;
	return void 0;
}

/**
 * 每个厂商默认凭据链是否可解析。
 *
 * 配置页的「已配置密钥」徽标必须跟随所选厂商，而不是只反映加载时的 target；
 * 因此 GET 一次给出全部厂商的状态。`custom` 的引用名由用户填写，没有默认链，
 * 恒为 false（UI 另行提示「取决于凭据引用」）。
 *
 * @param ctx - 插件上下文（credentials 经 `ctx.get` 取得）。
 * @returns 厂商 → 是否至少有一条默认引用可解析。
 */
async function credentialState(ctx: Context): Promise<Record<string, boolean>> {
	const chains = new Map<string, string[]>();
	for (const capability of Object.values(ALL_TARGETS)) {
		if (capability.support === "unsupported") continue;
		const names = chains.get(capability.vendor) ?? [];
		for (const name of capability.defaults.apiKeyEnv) {
			if (!names.includes(name)) names.push(name);
		}
		chains.set(capability.vendor, names);
	}
	const entries = await Promise.all(VENDORS.map(async (vendor) => {
		const names = chains.get(vendor) ?? [];
		return [vendor, names.length > 0 && await hasCredential(ctx, names)] as const;
	}));
	return Object.fromEntries(entries);
}

/**
 * 校验依赖其他字段取值的组合限制。
 *
 * 智谱 `search_pro_sogou` 只接受 10/20/30/40/50 的 `count`；这是字段级规格表达不了
 * 的约束，所以在合并后的桶上校验。
 *
 * @param capability - 目标能力。
 * @param merged - 合并后的桶（现有 + 本次 patch）。
 * @returns 错误文案，或 undefined。
 */
function validateTargetValues(capability: Capability, merged: Record<string, unknown>): string | undefined {
	if (capability.vendor !== "zhipu" || merged.searchEngine !== "search_pro_sogou") return void 0;
	const count = merged.count;
	if (typeof count !== "number") return void 0;
	const allowed = [10, 20, 30, 40, 50];
	return allowed.includes(count) ? void 0 : "search_pro_sogou 的 count 只支持 10/20/30/40/50";
}

/** 一次已校验的配置草稿：目标、待保存补丁与合并进已保存桶的结果。 */
interface ConfigDraft {
	readonly capability: Capability;
	readonly patch: Record<string, unknown>;
	readonly cleared: readonly string[];
	readonly merged: Record<string, unknown>;
}

/**
 * 校验一次配置提交并合并到已保存的桶。
 *
 * 保存与测试连接共用这条路径，两处校验不会漂移。`support` 是唯一的目标门槛：
 * `isSelectable` 的判定与它等价（`capabilityOf` 已保证 target 存在）。
 *
 * @param record - 已解析的请求体。
 * @returns 草稿；校验失败时返回错误文案。
 */
function configDraftOf(record: Record<string, unknown>): ConfigDraft | { readonly error: string } {
	const { vendor, protocol } = record;
	if (typeof vendor !== "string" || typeof protocol !== "string") return { error: "请求体必须包含 vendor 与 protocol" };
	const id = `${vendor}/${protocol}`;
	const capability = capabilityOf(id);
	if (capability === void 0) return { error: `未知的 target: ${id}` };
	if (capability.support === "unsupported") return { error: `${id} 不可用：${capability.reason ?? "不支持"}` };
	const { patch, cleared, error } = buildConfigPatch(capability, record);
	if (error !== void 0) return { error };
	const merged: Record<string, unknown> = { ...(readConfigDocument().targets[id] ?? {}), ...patch };
	for (const key of cleared) delete merged[key];
	const customError = validateCustom(capability, merged);
	if (customError !== void 0) return { error: customError };
	const valueError = validateTargetValues(capability, merged);
	if (valueError !== void 0) return { error: valueError };
	return { capability, patch, cleared, merged };
}

/**
 * 在 webServer 服务上注册配置 HTTP 端点（仅 web profile）。
 *
 * @param ctx - 插件上下文（credentials 经 `ctx.get` 取得）。
 * @param webServer - host webserver 服务。
 * @param onTestOutcome - 测试连接的观测采集出口；未启用观测时省略。
 */
export function registerConfigEndpoint(ctx: Context, webServer: WebServerLike, onTestOutcome?: OutcomeListener): () => void {
	/** 每次打开配置页都会探测全部厂商的凭据链；短 TTL 合并重复的 GET，保存后立即失效。 */
	const CREDENTIAL_CACHE_MS = 2000;
	let credentialCache: { at: number; value: Record<string, boolean> } | undefined;
	const cachedCredentialState = async (): Promise<Record<string, boolean>> => {
		const now = Date.now();
		if (credentialCache !== undefined && now - credentialCache.at < CREDENTIAL_CACHE_MS) return credentialCache.value;
		const value = await credentialState(ctx);
		credentialCache = { at: now, value };
		return value;
	};
	const disposeConfig = webServer.register({
		kind: "exact",
		path: "/api/web-search-diy/config",
		handler: async (req, res) => {
			if (req.method === "GET") {
				const document = readConfigDocument();
				const target = selectedTargetOf(document) ?? await selectDefaultTarget(ctx, document);
				const capability = capabilityOf(target) ?? ALL_TARGETS[DEFAULT_TARGET];
				const bucket = document.targets[target] ?? {};
				const keyConfigured = await hasCredential(ctx, capability.defaults.apiKeyEnv);
				const credentials = await cachedCredentialState();
				const snapshot: ConfigSnapshot = {
					version: CONFIG_VERSION,
					selection: { vendor: capability.vendor, protocol: capability.protocol },
					target: bucket,
					targets: document.targets,
					keyConfigured,
					/** 每个厂商的默认链状态：Client 切厂商时据此更新密钥徽标。 */
					credentials,
					/** 每种搜索形态的默认落点：Client 切换搜索方式时使用。 */
					shapeDefaults: SHAPE_DEFAULT_TARGETS,
					catalog: catalogPayload()
				};
				return sendJson(res, 200, snapshot);
			}
			if (req.method === "POST") {
				const record = await readJsonObjectBody(req, res);
				if (record === void 0) return;
				const draft = configDraftOf(record);
				if ("error" in draft) return sendJson(res, 400, { error: draft.error });
				const { capability, patch, cleared, merged } = draft;
				if (typeof record.apiKey === "string" && record.apiKey.length > 0) {
					const credentials = ctx.get("credentials") as CredentialsLike | undefined;
					if (credentials === void 0) return sendJson(res, 400, { error: "credentials 服务不可用，无法保存 API key" });
					const refName = typeof merged.apiKeyEnv === "string" && merged.apiKeyEnv.length > 0 ? merged.apiKeyEnv : capability.defaults.apiKeyEnv[0];
					if (refName === void 0) return sendJson(res, 400, { error: "请先填写 apiKeyEnv（凭据引用名）" });
					try {
						await credentials.set(credentialRef(refName), record.apiKey);
					} catch (cause) {
						return sendJson(res, 400, { error: `API key 保存失败: ${String(cause)}` });
					}
				}
				const saved = saveConfig(capability.vendor, capability.protocol, patch, cleared);
				/** The save may have written a key or changed apiKeyEnv; the next GET must re-probe. */
				credentialCache = void 0;
				const keyConfigured = await hasCredential(ctx, capability.defaults.apiKeyEnv);
				return sendJson(res, 200, { ok: true, keyConfigured, targets: saved.targets });
			}
			return sendJson(res, 405, { error: "仅支持 GET / POST" });
		}
	});
	/**
	 * 用当前草稿（含已保存值）执行一次最小搜索，不写盘。失败也返回 200，
	 * 由 `ok` 字段区分，便于 UI 统一渲染。
	 */
	const disposeTest = webServer.register({
		kind: "exact",
		path: "/api/web-search-diy/test",
		handler: async (req, res) => {
			if (req.method !== "POST") return sendJson(res, 405, { error: "仅支持 POST" });
			const record = await readJsonObjectBody(req, res);
			if (record === void 0) return;
			const draft = configDraftOf(record);
			if ("error" in draft) return sendJson(res, 400, { error: draft.error });
			const { capability, merged } = draft;
			/** 草稿未显式设置时给 60 秒：测试连接的预算不应被 25 秒的搜索超时打断。 */
			if (merged.requestTimeoutMs === void 0) merged.requestTimeoutMs = 60_000;
			const resolved = resolveOptions(ctx, { version: CONFIG_VERSION, targets: { [capability.id]: merged } }, capability.id as TargetId);
			/** 允许用刚填入、尚未保存的 API Key 做一次干跑：只覆盖本次解析结果，不写凭据面也不写配置。 */
			const stagedKey = typeof record.apiKey === "string" && record.apiKey.length > 0 ? record.apiKey : void 0;
			const options = stagedKey !== void 0 ? { ...resolved, resolveApiKey: async () => stagedKey } : resolved;
			const started = Date.now();
			try {
				const result = await new DiySearchProvider(() => options, {
					...(onTestOutcome !== void 0 ? { onOutcome: onTestOutcome } : {}),
					kind: "test"
				}).search({ query: "OpenAI", maxResults: 3 }, AbortSignal.timeout(60_000));
				return sendJson(res, 200, {
					ok: true,
					sourceCount: result.sources.length,
					sourceQuality: capability.search.sourceQuality,
					degraded: capability.support === "degraded",
					latencyMs: Date.now() - started,
					contentPreview: (result.content ?? "").slice(0, 200)
				});
			} catch (cause) {
				return sendJson(res, 200, {
					ok: false,
					degraded: capability.support === "degraded",
					latencyMs: Date.now() - started,
					error: cause instanceof Error ? cause.message : String(cause)
				});
			}
		}
	});
	/**
	 * 按引用名逐个探测凭据是否可解析：配置页在用户编辑 `apiKeyEnv` 草稿时也能给出
	 * 准确徽标，而不是只反映厂商默认链。只返回布尔值，绝不返回密钥内容。
	 */
	const disposeCredentialStatus = webServer.register({
		kind: "exact",
		path: "/api/web-search-diy/credential-status",
		handler: async (req, res) => {
			if (req.method !== "POST") return sendJson(res, 405, { error: "仅支持 POST" });
			const record = await readJsonObjectBody(req, res);
			if (record === void 0) return;
			const raw = Array.isArray(record.refs) ? record.refs : [];
			const refs = [...new Set(raw.filter((item): item is string => typeof item === "string" && isCredentialRefName(item)))].slice(0, 32);
			const entries = await Promise.all(refs.map(async (ref) => [ref, await hasCredential(ctx, [ref])] as const));
			return sendJson(res, 200, { configured: Object.fromEntries(entries) });
		}
	});
	return () => {
		/** 后注册先释放。 */
		disposeCredentialStatus();
		disposeTest();
		disposeConfig();
	};
}