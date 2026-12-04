/**
 * dsh-web-search-diy 2.0 — 为 DeepSeek Harness 的 web 能力面（`ctx.web`）注册搜索
 * provider，支持三层选择：搜索形态（协议内置 / 纯工具）→ 协议 → 厂商。
 *
 * 协议：
 * - `chat-completions`：OpenAI 兼容 Chat Completions，按厂商分 4 个变体；
 * - `responses`：OpenAI 兼容 Responses API + 内置 `web_search` 工具；
 * - `anthropic-messages`：Anthropic 兼容 Messages API + `web_search_*` 服务端工具；
 * - `search`：纯工具搜索（智谱 / DeepSeek / Kimi 模板），无模型回合。
 *
 * 厂商差异集中在 `catalog.ts`；配置只走 UI 管理的文件与凭据面，不注册 settings 段。
 *
 * @module dsh-web-search-diy
 */
import type { Context } from "@deepseek-ai/cordis";
import type {} from "@deepseek-ai/dsh-agent";
import { DEFAULT_TARGET, type TargetId } from "./catalog.ts";
import { readConfigDocument, selectDefaultTarget } from "./config.ts";
import { registerConfigEndpoint, type WebServerLike } from "./endpoint.ts";
import { registerObservabilityEndpoints } from "./observability/endpoint.ts";
import { importHistorical } from "./observability/import.ts";
import { ObservationStore } from "./observability/store.ts";
import { resolveCurrentOptions } from "./options.ts";
import { DiySearchProvider } from "./provider.ts";

/** Cordis 插件名，供 loader 诊断使用。 */
export const name = "web-search-diy";
/** 本 provider 注册进的 web 能力面。 */
export const inject = ["web"];

/**
 * 注册搜索 provider 与配置端点。
 *
 * 默认 target 在加载时按「已保存选择 → 可解析凭据 → DeepSeek 纯工具搜索」异步确定；
 * 每次搜索都重新读取文件，因此保存后立即生效，无需重启。
 *
 * @param ctx - Cordis 插件上下文。
 */
export function apply(ctx: Context): void {
	let fallback: TargetId = DEFAULT_TARGET;
	selectDefaultTarget(ctx, readConfigDocument()).then((target) => {
		fallback = target;
	}, () => void 0);
	/**
	 * 观测库打不开（`node:sqlite` 缺失、目录不可写、文件损坏）时整层禁用：
	 * 搜索照常注册，只是不产生记录。
	 */
	/** 测试替身不提供 logger；诊断输出保持可选。 */
	const warn = (message: string): void => {
		ctx.logger?.warn?.(message);
	};
	const store = ObservationStore.open({ warn });
	if (store !== void 0) ctx.effect(() => () => store.close(), `${name}: observability store`);
	/**
	 * 注册的 disposer 必须交给本插件的 effect。seam 把注册挂在自己的 fiber 上，
	 * 插件被禁用或热重载时不会随之注销；残留的 `diy-search` 会让下一次加载撞上
	 * `WEB_DUPLICATE_PROVIDER`，而且旧 provider 还会继续被选中。
	 */
	ctx.effect(() => ctx.web.registerSearchProvider(new DiySearchProvider(
		() => resolveCurrentOptions(ctx, fallback),
		{
			warn,
			...(store !== void 0 ? { onOutcome: (outcome) => store.record(outcome) } : {}),
			sessionId: () => ctx.get("agents")?.currentInitiator()?.session.id
		}
	)), `${name}: search provider`);
	// The config endpoint rides the webServer service when it appears (web
	// profiles). Non-web compositions never provide webServer, so the inject
	// simply never fires — no dedicated row or disabled flag is needed.
	ctx.inject(["webServer"], (sctx) => {
		/**
		 * The route registration returns a disposer. It belongs to the injected
		 * child fiber (`sctx`), not this plugin's fiber: when `webServer` goes
		 * away the child unloads, and its effect must release the routes before a
		 * replacement server is provided — otherwise the same paths are registered
		 * twice and the old ones linger.
		 */
		sctx.effect(() => {
			const webServer = (sctx as unknown as { webServer: WebServerLike }).webServer;
			const disposeConfig = registerConfigEndpoint(ctx, webServer, store !== void 0 ? (outcome) => store.record(outcome) : void 0);
			const disposeObservability = store !== void 0
				? registerObservabilityEndpoints(store, webServer, (sinceMs, untilMs, onProgress) => importHistorical(store, {
					sinceMs,
					untilMs,
					...(onProgress !== void 0 ? { onProgress } : {})
				}))
				: () => {};
			return () => {
				/** 撤销顺序与注册相反，便于诊断时按日志倒推。 */
				disposeObservability();
				disposeConfig();
			};
		}, `${name}: web routes`);
	});
}

export {
	ALL_TARGETS,
	CATALOG,
	CUSTOM_TARGETS,
	capabilityOf,
	DEFAULT_TARGET,
	hasField,
	isSelectable,
	isTargetId,
	joinEndpoint,
	LEGACY_MODE_TARGETS,
	OFFICIAL_TARGET_IDS,
	PROTOCOLS,
	SHAPE_DEFAULT_TARGETS,
	splitList,
	splitTargetId,
	targetIdOf,
	UNSUPPORTED_CATALOG,
	VENDORS
} from "./catalog.ts";
export type { Capability, FieldKey, Protocol, SearchKind, Shape, Support, TargetId, TargetOptions, Template, Vendor } from "./catalog.ts";
export type { CatalogSnapshotEntry, ConfigSnapshot } from "./contract.ts";
export {
	buildConfigPatch,
	CONFIG_VERSION,
	configFilePath,
	hasCredential,
	projectTarget,
	readConfigDocument,
	saveConfig,
	selectDefaultTarget
} from "./config.ts";
export { registerConfigEndpoint, readJsonBody, sendJson } from "./endpoint.ts";
export { DEFAULT_API_VERSION, resolveCurrentOptions, resolveOptions, selectedTargetOf } from "./options.ts";
export { USER_AGENT, httpErrorCode } from "./transport.ts";
export { ObservationStore } from "./observability/store.ts";
export { openObservationDatabase, observationDatabasePath, retain, SCHEMA_VERSION } from "./observability/schema.ts";
export { registerObservabilityEndpoints } from "./observability/endpoint.ts";
export { HISTORICAL_TARGET, importHistorical } from "./observability/import.ts";
export { percentile, resolveRange, summarize } from "./observability/aggregate.ts";
export { DiySearchProvider, OpenAiSearchProvider, PROVIDER_ID } from "./provider.ts";
export { mapAnthropicResponse } from "./protocols/anthropic.ts";
export { mapChatAnnotationsResponse, mapQwenChatResponse, mapZhipuChatResponse } from "./protocols/chat.ts";
export { mapResponsesResponse } from "./protocols/responses.ts";
export { mapStandaloneResponse, mapZhipuWebSearchResponse, TEMPLATES } from "./protocols/search.ts";
export type { RecordedSearchRequest, ResolvedSettings, SearchOptions } from "./types.ts";
export type {
	ExportFormat,
	ObservationKind,
	ObservationRecord,
	ObservationSource,
	ObservabilitySummary,
	RecordsQuery,
	SearchOutcome
} from "./observability/types.ts";