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

import { ID, NS, SIDEBAR_ORDER } from "./consts.ts";
import type { PluginContext, SlotProps, WorkspaceView } from "./types.ts";
import { CardPage, WorkspacePage } from "./workspace.tsx";
import { PanelIcon } from "./icons.tsx";
import { injectStyles } from "./styles.ts";
import { ALL_LOCALES } from "./locale.ts";
import { requestWorkspaceView } from "./navigation.ts";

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
function apply(ctx: PluginContext): void {
	ctx.effect(() => {
		injectStyles();
	}, `${ID}: page stylesheet`);
	ctx.effect(() => ctx.locale.register(NS, ALL_LOCALES), `${ID}: dictionaries`);
	const t = ctx.locale.bind(NS);

	const openPanel = (view: WorkspaceView): boolean => {
		try {
			const layout = (typeof ctx.get === "function" ? ctx.get("layout") : ctx.layout) as { selectPanel?: (id: string) => void } | null | undefined;
			if (layout === null || layout === undefined || typeof layout.selectPanel !== "function") return false;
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
			order: SIDEBAR_ORDER,
			locale: NS,
			label: () => t("sidebarTitle")
		}, (props: SlotProps) => <PanelIcon size={props.size ?? 16} active={props.active} />));
	}, `${ID}: sidebar.panellist registration`);

	ctx.effect(() => {
		ctx.slots.inject("main", () => ctx.slots.register({
			name: "main",
			key: ID,
			locale: NS
		}, (props: SlotProps) => <WorkspacePage t={props.t} />));
	}, `${ID}: main registration`);

	ctx.effect(() => {
		ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
			name: "plugins.bundle.config",
			key: ID,
			locale: NS
		}, (props: SlotProps) => (
			props.view === "summary"
				? props.t("cardSummary")
				: <CardPage t={props.t} openPanel={openPanel} />
		)));
	}, `${ID}: plugins.bundle.config registration`);
}

export { ID, apply, inject };
