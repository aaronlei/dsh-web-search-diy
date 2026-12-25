/**
 * 插件工作台外壳：
 *   - `WorkspacePage`：注册到宿主 `main` 槽位的整页界面（内层左侧导航 + 宽屏内容区），
 *     包含「搜索设置」「观测概览」「搜索记录」「数据管理」四个直达目的地。
 *   - `CardPage`：注册到 `plugins.bundle.config` 的轻量入口卡片，一键跳到侧边栏整页面板；
 *     宿主没有 `layout.selectPanel` 时回退为内嵌完整工作台。
 */

import * as react from "react";
import type { WorkspaceView } from "./types.ts";
import type { Snapshot } from "./types.ts";
import { CONFIG_URL } from "./consts.ts";
import { getJson } from "./http.ts";
import { ConfigPage } from "./page.tsx";
import { ObsPage } from "./obs/page.tsx";
import { protocolLabel, vendorLabel } from "./labels.ts";
import { Icon, type IconName, PluginMark } from "./icons.tsx";
import {
	consumeWorkspaceRequest,
	initialWorkspaceView,
	rememberWorkspaceView,
	subscribeWorkspaceRequests
} from "./navigation.ts";

/** Inner navigation entry metadata. */
interface NavEntry {
	readonly id: WorkspaceView;
	readonly icon: IconName;
	readonly labelKey: string;
	readonly introKey: string;
}

const NAV_GROUPS: readonly { readonly labelKey: string; readonly items: readonly NavEntry[] }[] = [
	{
		labelKey: "navGroupSearch",
		items: [
			{ id: "config", icon: "sliders", labelKey: "navConfig", introKey: "configIntro" }
		]
	},
	{
		labelKey: "navGroupObs",
		items: [
			{ id: "overview", icon: "chart", labelKey: "navOverview", introKey: "overviewIntro" },
			{ id: "records", icon: "list", labelKey: "navRecords", introKey: "recordsIntro" },
			{ id: "data", icon: "database", labelKey: "obsDataManagement", introKey: "dataIntro" }
		]
	}
];

const NAV_ITEMS: readonly NavEntry[] = NAV_GROUPS.flatMap((group) => group.items);

/** The full-page workspace rendered for the `main` slot. */
export function WorkspacePage({ t }: { t: (key: string) => string }) {
	const [view, setView] = react.useState<WorkspaceView>(() => consumeWorkspaceRequest() ?? initialWorkspaceView());
	const [activeSnapshot, setActiveSnapshot] = react.useState<Snapshot | null>(null);
	const [revision, setRevision] = react.useState(0);
	const workRef = react.useRef<HTMLDivElement | null>(null);
	const tabRefs = react.useRef(new Map<WorkspaceView, HTMLButtonElement | null>());

	/** External requests (e.g. clicking a shortcut on the Plugins-page card while mounted). */
	react.useEffect(() => subscribeWorkspaceRequests((next) => {
		rememberWorkspaceView(next);
		setView(next);
	}), []);

	/** Lightweight snapshot for the sidebar footer's active-source card; refreshed after saves. */
	react.useEffect(() => {
		const controller = new AbortController();
		void getJson<Snapshot>(CONFIG_URL, controller.signal).then(
			(data) => {
				if (!controller.signal.aborted && data !== null && typeof data === "object") setActiveSnapshot(data);
			},
			() => {
				/** Footer summary is best-effort; the settings page reports its own load errors. */
			}
		);
		return () => controller.abort();
	}, [revision]);

	react.useEffect(() => {
		const element = workRef.current;
		if (element !== null && typeof element.scrollTo === "function") element.scrollTo({ top: 0 });
	}, [view]);

	const selectView = (next: WorkspaceView): void => {
		rememberWorkspaceView(next);
		setView(next);
	};

	const moveFocus = (event: react.KeyboardEvent, index: number): void => {
		const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
		if (!keys.includes(event.key)) return;
		event.preventDefault();
		const last = NAV_ITEMS.length - 1;
		const nextIndex = event.key === "Home" ? 0
			: event.key === "End" ? last
				: event.key === "ArrowDown" || event.key === "ArrowRight"
					? (index + 1) % NAV_ITEMS.length
					: (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
		const target = NAV_ITEMS[nextIndex];
		selectView(target.id);
		tabRefs.current.get(target.id)?.focus();
	};

	const active = activeSnapshot;
	const activeSelection = active?.selection;
	const activeId = activeSelection !== undefined ? `${activeSelection.vendor}/${activeSelection.protocol}` : "";
	const activeEntry = active?.catalog?.find((item) => item.id === activeId);
	const activeLabel = activeSelection !== undefined
		? `${vendorLabel(t, activeSelection.vendor)} · ${protocolLabel(t, activeSelection.protocol)}`
		: t("loading");
	const activeKeyConfigured = activeSelection !== undefined
		? (active?.credentials?.[activeSelection.vendor] ?? active?.keyConfigured ?? false)
		: false;

	const activeNav = NAV_ITEMS.find((item) => item.id === view) ?? NAV_ITEMS[0];

	return (
		<div className="dwsd-root dwsd-shell">
			<aside className="dwsd-sidenav">
				<div className="dwsd-brand">
					<span className="dwsd-brandMark"><PluginMark size={28} /></span>
					<div className="dwsd-brandText">
						<h1 className="dwsd-brandTitle">{t("sidebarTitle")}</h1>
						<p className="dwsd-brandSub">dsh-web-search-diy</p>
					</div>
				</div>

				<nav className="dwsd-nav" aria-label={t("tabNav")}>
					{NAV_GROUPS.map((group) => (
						<div className="dwsd-navGroup" key={group.labelKey}>
							<div className="dwsd-navGroupLabel">{t(group.labelKey)}</div>
							{group.items.map((item) => {
								const index = NAV_ITEMS.indexOf(item);
								const on = view === item.id;
								return (
									<button
										key={item.id}
										ref={(node) => { tabRefs.current.set(item.id, node); }}
										type="button"
										aria-current={on ? "page" : undefined}
										className={on ? "dwsd-navItem dwsd-navItemOn" : "dwsd-navItem"}
										onClick={() => { selectView(item.id); }}
										onKeyDown={(event) => { moveFocus(event, index); }}
									>
										<span className="dwsd-navIcon"><Icon name={item.icon} size={16} /></span>
										<span className="dwsd-navLabel">{t(item.labelKey)}</span>
									</button>
								);
							})}
						</div>
					))}
				</nav>

				<div className="dwsd-sideFoot">
					<button type="button" className="dwsd-sideActive" onClick={() => { selectView("config"); }} title={t("navConfig")}>
						<span className="dwsd-sideActiveLabel">{t("activeSource")}</span>
						<span className="dwsd-sideActiveValue">{active === null ? "…" : activeLabel}</span>
						<span className="dwsd-sideActiveMeta">
							<span className={activeKeyConfigured ? "dwsd-statusDot dwsd-statusDotOk" : "dwsd-statusDot dwsd-statusDotWarn"} aria-hidden="true" />
							<span>{active === null ? "—" : (activeKeyConfigured ? t("keyConfiguredShort") : t("keyMissingShort"))}</span>
						</span>
						{activeEntry !== undefined ? <span className="dwsd-sideActiveTarget">{activeEntry.id}</span> : null}
					</button>
				</div>
			</aside>

			<div className="dwsd-workarea" ref={workRef}>
				<header className="dwsd-viewHead">
					<div className="dwsd-viewHeadText">
						<h2 className="dwsd-viewTitle">{t(activeNav.labelKey)}</h2>
						<p className="dwsd-viewDesc">{t(activeNav.introKey)}</p>
					</div>
					<div className="dwsd-viewHeadSide">
						{view === "config"
							? (
								<button type="button" className="dwsd-btn" onClick={() => { selectView("overview"); }}>
									<Icon name="chart" size={14} />
									{t("openObsShortcut")}
								</button>
							)
							: view !== "data"
								? (
									<button type="button" className="dwsd-btn" onClick={() => { selectView("config"); }}>
										<Icon name="sliders" size={14} />
										{t("navConfig")}
									</button>
								)
								: null}
					</div>
				</header>

				<div className="dwsd-viewBody" key={view === "config" ? "view-config" : "view-obs"}>
					{view === "config"
						? <ConfigPage t={t} onSaved={() => { setRevision((value) => value + 1); }} onOpenObs={() => { selectView("overview"); }} />
						: <ObsPage t={t} section={view} onSectionChange={selectView} />}
				</div>
			</div>
		</div>
	);
}

/** Props of the Plugins-page entry card. */
export interface CardPageProps {
	readonly t: (key: string) => string;
	/** Opens the left-sidebar panel on `view`; returns false when navigation is unavailable. */
	readonly openPanel?: (view: WorkspaceView) => boolean;
}

/** Compact card inside 插件 → 本插件 → 设置, redirecting to the wide sidebar workspace. */
export function CardPage({ t, openPanel }: CardPageProps) {
	const [inlineFallback, setInlineFallback] = react.useState(false);

	const go = (view: WorkspaceView): void => {
		if (openPanel === undefined || !openPanel(view)) setInlineFallback(true);
	};

	if (inlineFallback || openPanel === undefined) {
		return <div className="dwsd-inlineFallback"><WorkspacePage t={t} /></div>;
	}

	return (
		<div className="dwsd-root dwsd-entryCardWrap">
			<div className="dwsd-entryCard">
				<div className="dwsd-entryHead">
					<span className="dwsd-entryMark"><PluginMark size={38} /></span>
					<div className="dwsd-entryText">
						<h3 className="dwsd-entryTitle">{t("cardEntryTitle")}</h3>
						<p className="dwsd-entryDesc">{t("cardEntryDesc")}</p>
					</div>
				</div>
				<div className="dwsd-entryActions">
					<button type="button" className="dwsd-btn dwsd-btnPrimary dwsd-btnLg" onClick={() => { go("config"); }}>
						<Icon name="sliders" size={15} />
						{t("cardOpenConfig")}
					</button>
					<button type="button" className="dwsd-btn dwsd-btnLg" onClick={() => { go("overview"); }}>
						<Icon name="chart" size={15} />
						{t("cardOpenObs")}
					</button>
				</div>
				<div className="dwsd-entryHintBox">
					<Icon name="sparkle" size={14} />
					<span>{t("cardPinHint")}</span>
				</div>
			</div>
		</div>
	);
}
