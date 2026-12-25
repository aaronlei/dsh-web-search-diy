/**
 * 插件客户端样式表：设计变量、工作台外壳、搜索设置页、入口卡片与通用按钮/表单控件。
 * 观测页样式在 `obs/styles.ts`，由 {@link CARD_CSS} 合并注入。
 *
 * 主题约定：
 *   - 语义色一律读 DSH 的 `--dsw-alias-*`（这些 token 宿主深浅主题都会定义），
 *     品牌蓝锚定插件图标的 `#5279f4`，深浅主题通过 `body[data-ds-dark-theme]` 微调；
 *   - 不在组件内联颜色（VendorBadge 的品牌色除外），随宿主切换语言/主题实时跟随。
 *
 * @module dsh-web-search-diy/client/styles
 */
import { ID } from "./consts.ts";
import { OBS_CSS } from "./obs/styles.ts";

/** Base + workspace + settings stylesheet. */
const BASE_CSS = `
.dwsd-root {
	--dwsd-text: var(--dsw-alias-label-primary, #171a21);
	--dwsd-text-2: var(--dsw-alias-label-secondary, #4b5563);
	--dwsd-text-3: var(--dsw-alias-label-tertiary, #788292);
	--dwsd-text-disabled: var(--dsw-alias-label-dimmed, #aab2bf);
	--dwsd-page: var(--dsw-alias-bg-base, #ffffff);
	--dwsd-surface: var(--dsw-alias-bg-layer-2, #ffffff);
	--dwsd-surface-2: color-mix(in srgb, var(--dwsd-text) 3.2%, var(--dwsd-surface));
	--dwsd-surface-3: color-mix(in srgb, var(--dwsd-text) 6%, var(--dwsd-surface));
	--dwsd-hover: color-mix(in srgb, var(--dwsd-text) 4.5%, var(--dwsd-surface));
	--dwsd-input-bg: var(--dsw-alias-bg-base, #ffffff);
	--dwsd-canvas: color-mix(in srgb, #5279f4 2.4%, var(--dwsd-page));
	--dwsd-sidenav-bg: color-mix(in srgb, #5279f4 3.2%, var(--dwsd-page));
	--dwsd-border-subtle: var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.06));
	--dwsd-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));
	--dwsd-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.14));

	--dwsd-brand: #5279f4;
	--dwsd-brand-strong: #3f63e6;
	--dwsd-brand-soft: color-mix(in srgb, var(--dwsd-brand) 10%, transparent);
	--dwsd-brand-softer: color-mix(in srgb, var(--dwsd-brand) 5%, transparent);
	--dwsd-brand-line: color-mix(in srgb, var(--dwsd-brand) 42%, transparent);
	--dwsd-brand-ring: 0 0 0 3px color-mix(in srgb, var(--dwsd-brand) 18%, transparent);
	--dwsd-btn-bg: #5279f4;
	--dwsd-btn-hover: #4368e6;
	--dwsd-btn-ink: #ffffff;

	--dwsd-ok: var(--dsw-alias-state-success-primary, #16a34a);
	--dwsd-ok-ink: #15803d;
	--dwsd-ok-soft: color-mix(in srgb, var(--dwsd-ok) 11%, transparent);
	--dwsd-warn: var(--dsw-alias-state-warn-primary, #d97706);
	--dwsd-warn-ink: #b45309;
	--dwsd-warn-soft: color-mix(in srgb, var(--dwsd-warn) 13%, transparent);
	--dwsd-danger: var(--dsw-alias-state-error-primary, #dc2626);
	--dwsd-danger-soft: color-mix(in srgb, var(--dwsd-danger) 10%, transparent);
	--dwsd-danger-line: color-mix(in srgb, var(--dwsd-danger) 30%, transparent);

	--dwsd-radius: 12px;
	--dwsd-radius-lg: 14px;
	--dwsd-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
	--dwsd-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
	--dwsd-shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 2px 8px -4px rgba(15, 23, 42, 0.06);
	--dwsd-shadow-pop: 0 12px 32px -8px rgba(15, 23, 42, 0.2), 0 2px 8px rgba(15, 23, 42, 0.08);
	--dwsd-shadow-dock: 0 4px 24px -6px rgba(15, 23, 42, 0.14), 0 1px 4px rgba(15, 23, 42, 0.06);

	color: var(--dwsd-text);
	font-family: var(--dsw-font-family-sans, inherit);
	-webkit-font-smoothing: antialiased;
}
body[data-ds-dark-theme] .dwsd-root {
	--dwsd-brand: #7c96ff;
	--dwsd-brand-strong: #8ea4ff;
	--dwsd-btn-bg: #4b72ee;
	--dwsd-btn-hover: #3d63dd;
	--dwsd-canvas: color-mix(in srgb, #5279f4 3.5%, var(--dwsd-page));
	--dwsd-sidenav-bg: color-mix(in srgb, #5279f4 5%, var(--dwsd-page));
	--dwsd-ok-ink: #4ade80;
	--dwsd-warn-ink: #fbbf24;
	--dwsd-danger: var(--dsw-alias-state-error-primary, #f87171);
	--dwsd-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.24);
	--dwsd-shadow-card: 0 1px 2px rgba(0, 0, 0, 0.22);
	--dwsd-shadow-pop: 0 16px 40px rgba(0, 0, 0, 0.45);
	--dwsd-shadow-dock: 0 6px 28px rgba(0, 0, 0, 0.38), 0 1px 4px rgba(0, 0, 0, 0.3);
	color-scheme: dark;
}
.dwsd-root *, .dwsd-root *::before, .dwsd-root *::after { box-sizing: border-box; }
.dwsd-root :is(button, a, input, select, summary):focus-visible {
	outline: 2px solid var(--dwsd-brand);
	outline-offset: 2px;
}

/* ============================== 通用按钮 ============================== */
.dwsd-btn {
	appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
	height: 34px; padding: 0 13px; border-radius: 9px;
	border: 1px solid var(--dwsd-border-strong);
	background: var(--dwsd-surface); color: var(--dwsd-text-2);
	font: inherit; font-size: 13px; font-weight: 500; line-height: 1;
	text-decoration: none; white-space: nowrap; cursor: pointer;
	box-shadow: var(--dwsd-shadow-sm);
	transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dwsd-btn:hover:not(:disabled) { background: var(--dwsd-hover); color: var(--dwsd-text); border-color: var(--dwsd-border-strong); }
.dwsd-btn:active:not(:disabled) { transform: translateY(0.5px); }
.dwsd-btn:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }
.dwsd-btnPrimary, .dwsd-btnPrimary.dwsd-discard {
	background: var(--dwsd-btn-bg); border-color: transparent; color: var(--dwsd-btn-ink);
	box-shadow: 0 1px 2px rgba(63, 99, 230, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.14);
}
.dwsd-btnPrimary:hover:not(:disabled), .dwsd-btnPrimary.dwsd-discard:hover:not(:disabled) {
	background: var(--dwsd-btn-hover); border-color: transparent; color: var(--dwsd-btn-ink);
}
.dwsd-btnSmall { height: 28px; padding: 0 10px; font-size: 12px; border-radius: 7px; }
.dwsd-btnLg { height: 38px; padding: 0 18px; font-size: 13.5px; border-radius: 10px; }
.dwsd-btnGhost { background: transparent; border-color: transparent; box-shadow: none; }

/* ============================== 标签 / 徽标 ============================== */
.dwsd-tag {
	display: inline-flex; align-items: center; gap: 3px; flex: none;
	padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 18px;
	background: var(--dwsd-surface-3); color: var(--dwsd-text-2); white-space: nowrap;
}
.dwsd-tagBrand, .dwsd-tag-full, .dwsd-tag-custom { background: var(--dwsd-brand-soft); color: var(--dwsd-brand); }
.dwsd-tagWarn, .dwsd-tag-degraded { background: var(--dwsd-warn-soft); color: var(--dwsd-warn-ink); }
.dwsd-tagBad, .dwsd-tag-unsupported { background: var(--dwsd-danger-soft); color: var(--dwsd-danger); }

/* ============================== 工作台外壳 ============================== */
.dwsd-shell {
	display: grid; grid-template-columns: 210px minmax(0, 1fr);
	height: 100%; min-height: 0; min-width: 0; width: 100%;
	background: var(--dwsd-canvas);
}
.dwsd-sidenav {
	display: flex; flex-direction: column; gap: 22px; min-height: 0; overflow-y: auto;
	padding: 22px 14px 16px;
	border-right: 1px solid var(--dwsd-border);
	background: var(--dwsd-sidenav-bg);
	scrollbar-width: thin;
}
.dwsd-brand { display: flex; align-items: center; gap: 10px; padding: 0 4px; min-width: 0; }
.dwsd-brandMark {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 40px; height: 40px; border-radius: 11px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: 0 6px 16px -8px rgba(82, 121, 244, 0.35);
}
.dwsd-brandText { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dwsd-brandTitle { margin: 0; font-size: 14.5px; font-weight: 650; line-height: 1.3; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dwsd-brandSub { margin: 0; font-size: 10px; font-family: var(--dwsd-mono); color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.dwsd-nav { display: flex; flex-direction: column; gap: 20px; }
.dwsd-navGroup { display: flex; flex-direction: column; gap: 3px; }
.dwsd-navGroupLabel {
	padding: 0 10px 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
	color: var(--dwsd-text-3); user-select: none;
}
.dwsd-navItem {
	position: relative; display: flex; align-items: center; gap: 10px; width: 100%;
	padding: 9px 11px; border-radius: 9px;
	border: 1px solid transparent; background: transparent;
	color: var(--dwsd-text-2); font: inherit; font-size: 13px; font-weight: 500;
	text-align: left; cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dwsd-navItem:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }
.dwsd-navItemOn, .dwsd-navItemOn:hover {
	background: var(--dwsd-surface); border-color: var(--dwsd-border);
	color: var(--dwsd-brand); font-weight: 600;
	box-shadow: var(--dwsd-shadow-card);
}
.dwsd-navIcon { display: inline-flex; flex: none; color: var(--dwsd-text-3); }
.dwsd-navItem:hover .dwsd-navIcon { color: var(--dwsd-text-2); }
.dwsd-navItemOn .dwsd-navIcon, .dwsd-navItemOn:hover .dwsd-navIcon { color: var(--dwsd-brand); }
.dwsd-navLabel { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.dwsd-sideFoot { margin-top: auto; padding-top: 14px; border-top: 1px solid var(--dwsd-border); }
.dwsd-sideActive {
	appearance: none; width: 100%; text-align: left; cursor: pointer; font: inherit;
	display: flex; flex-direction: column; gap: 6px; min-width: 0;
	padding: 11px 12px; border-radius: 11px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-sm);
	transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dwsd-sideActive:hover { border-color: var(--dwsd-brand-line); box-shadow: var(--dwsd-shadow-card); }
.dwsd-sideActiveLabel { font-size: 11px; color: var(--dwsd-text-3); font-weight: 500; }
.dwsd-sideActiveValue { font-size: 13px; font-weight: 600; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dwsd-sideActiveMeta { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--dwsd-text-2); }
.dwsd-statusDot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.dwsd-statusDotOk { background: var(--dwsd-ok); }
.dwsd-statusDotWarn { background: var(--dwsd-warn); }
.dwsd-sideActiveTarget { font-family: var(--dwsd-mono); font-size: 11px; color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.dwsd-workarea {
	min-width: 0; min-height: 0; overflow-y: auto;
	padding: 22px 32px 40px;
	scrollbar-width: thin;
}
.dwsd-viewHead {
	position: sticky; top: -22px; z-index: 12;
	display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
	margin: -4px 0 18px; padding: 8px 2px 14px;
	background: var(--dwsd-canvas);
	border-bottom: 1px solid var(--dwsd-border-subtle);
}
.dwsd-viewHeadText { min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.dwsd-viewTitle { margin: 0; font-size: 20px; font-weight: 660; line-height: 1.3; letter-spacing: -0.01em; color: var(--dwsd-text); }
.dwsd-viewDesc { margin: 0; font-size: 12.5px; line-height: 1.6; color: var(--dwsd-text-2); }
.dwsd-viewHeadSide { display: flex; align-items: center; gap: 8px; flex: none; padding-top: 4px; }
.dwsd-viewBody { display: flex; flex-direction: column; min-width: 0; max-width: 1160px; }

/* ============================== 面板与表单网格 ============================== */
.dwsd-body { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding-bottom: 12px; }
.dwsd-panel {
	display: flex; flex-direction: column; gap: 16px; min-width: 0;
	padding: 20px 22px; border-radius: var(--dwsd-radius-lg);
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-card);
}
.dwsd-panelHead { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; min-width: 0; }
.dwsd-panelHead > div { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.dwsd-panelTitle { margin: 0; font-size: 14.5px; font-weight: 650; line-height: 1.4; color: var(--dwsd-text); }
.dwsd-panelDesc { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dwsd-text-3); }
.dwsd-titleWithIcon { flex-direction: row !important; align-items: flex-start; gap: 10px !important; }
.dwsd-panelIcon {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 30px; height: 30px; border-radius: 8px;
	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);
}
.dwsd-titleWithIcon > div { display: flex; flex-direction: column; gap: 4px; }
.dwsd-docLink {
	display: inline-flex; align-items: center; gap: 4px; flex: none;
	color: var(--dwsd-brand); font-size: 12.5px; font-weight: 500; text-decoration: none;
	padding: 4px 8px; border-radius: 6px;
}
.dwsd-docLink:hover { background: var(--dwsd-brand-soft); }

.dwsd-contextBanner {
	display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
	padding: 10px 14px; border-radius: 11px;
	background: var(--dwsd-brand-softer); border: 1px solid var(--dwsd-brand-line);
}
.dwsd-contextBannerIcon { display: inline-flex; color: var(--dwsd-brand); flex: none; }
.dwsd-contextBannerText { flex: 1; min-width: 200px; margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--dwsd-text); }

.dwsd-formGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 16px 20px; align-items: start; }
.dwsd-span2 { grid-column: 1 / -1; min-width: 0; }
.dwsd-credGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 16px 20px; align-items: start; }
.dwsd-refChainRow {
	display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
	padding: 8px 12px; border-radius: 9px;
	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);
}
.dwsd-refChainLabel { font-size: 12px; color: var(--dwsd-text-3); flex: none; }
.dwsd-refChainValue {
	font-family: var(--dwsd-mono); font-size: 12px; color: var(--dwsd-text-2);
	background: transparent; padding: 0; word-break: break-all;
}
.dwsd-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.dwsd-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 20px; }
.dwsd-label { color: var(--dwsd-text); font-size: 13px; font-weight: 550; line-height: 1.4; min-width: 0; }
.dwsd-badges { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.dwsd-badge {
	padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 18px;
	background: var(--dwsd-surface-3); color: var(--dwsd-text-2); white-space: nowrap;
}
.dwsd-badgeOk { background: var(--dwsd-ok-soft); color: var(--dwsd-ok-ink); }
.dwsd-badgeMuted { background: var(--dwsd-surface-3); color: var(--dwsd-text-3); }
.dwsd-input {
	width: 100%; height: 36px; padding: 0 11px;
	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;
	background: var(--dwsd-input-bg); color: var(--dwsd-text);
	font: inherit; font-size: 13px; line-height: 1.4;
	transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dwsd-input::placeholder { color: var(--dwsd-text-3); opacity: 0.75; }
.dwsd-input:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dwsd-brand) 35%, var(--dwsd-border-strong)); }
.dwsd-input:focus, .dwsd-input:focus-visible { outline: none; border-color: var(--dwsd-brand); box-shadow: var(--dwsd-brand-ring); }
.dwsd-input:disabled { background: var(--dwsd-surface-2); color: var(--dwsd-text-3); cursor: not-allowed; }
.dwsd-inputInvalid, .dwsd-inputInvalid:focus { border-color: var(--dwsd-danger); }
.dwsd-inputInvalid:focus { box-shadow: 0 0 0 3px var(--dwsd-danger-soft); }
select.dwsd-input { cursor: pointer; padding-right: 8px; }
.dwsd-hint { margin: 0; color: var(--dwsd-text-3); font-size: 12px; line-height: 1.55; }
.dwsd-invalid { margin: 0; color: var(--dwsd-danger); font-size: 12px; line-height: 1.5; }

.dwsd-secretWrap { position: relative; display: flex; align-items: center; min-width: 0; }
.dwsd-secretInput { padding-right: 38px; }
.dwsd-secretToggle {
	position: absolute; right: 5px; top: 50%; transform: translateY(-50%);
	display: inline-flex; align-items: center; justify-content: center;
	width: 28px; height: 28px; border: 0; border-radius: 6px;
	background: transparent; color: var(--dwsd-text-3); cursor: pointer;
}
.dwsd-secretToggle:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }

.dwsd-combo { position: relative; display: flex; align-items: center; min-width: 0; }
.dwsd-combo .dwsd-input { padding-right: 36px; }
.dwsd-comboToggle {
	position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
	display: inline-flex; align-items: center; justify-content: center;
	width: 28px; height: 28px; border: 0; border-radius: 6px;
	background: transparent; color: var(--dwsd-text-3); cursor: pointer;
}
.dwsd-comboToggle:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }
.dwsd-comboList {
	position: absolute; top: calc(100% + 5px); left: 0; right: 0; z-index: 40;
	max-height: 248px; overflow-y: auto; margin: 0; padding: 4px; list-style: none;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-strong);
	border-radius: 10px; box-shadow: var(--dwsd-shadow-pop);
}
.dwsd-comboList button {
	display: block; width: 100%; text-align: left; border: 0; border-radius: 6px;
	background: transparent; color: var(--dwsd-text); font: inherit; font-size: 12.5px;
	padding: 7px 9px; cursor: pointer; font-family: var(--dwsd-mono); word-break: break-all;
}
.dwsd-comboList button:hover { background: var(--dwsd-hover); }

.dwsd-pillGroup { display: flex; flex-wrap: wrap; gap: 7px; }
.dwsd-pill {
	position: relative; display: inline-flex; align-items: center; cursor: pointer; user-select: none;
	padding: 5px 11px; border-radius: 999px; font-size: 12.5px; line-height: 1.4;
	background: var(--dwsd-surface-2); color: var(--dwsd-text-2);
	border: 1px solid var(--dwsd-border); transition: all 140ms ease;
}
.dwsd-pill:hover { border-color: var(--dwsd-brand-line); color: var(--dwsd-text); }
.dwsd-pillOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 550; }
.dwsd-pillDisabled { opacity: 0.45; cursor: not-allowed; }
.dwsd-pillInput { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.dwsd-pill:has(.dwsd-pillInput:focus-visible) { outline: 2px solid var(--dwsd-brand); outline-offset: 2px; }

.dwsd-switchRow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 22px; }
.dwsd-switch {
	box-sizing: border-box; position: relative; flex: none;
	width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px;
	background: color-mix(in srgb, var(--dwsd-text) 18%, transparent);
	cursor: pointer; transition: background-color 160ms ease;
}
.dwsd-switchOn { background: var(--dwsd-btn-bg); }
.dwsd-switch:disabled { opacity: 0.45; cursor: not-allowed; }
.dwsd-thumb {
	display: block; width: 16px; height: 16px; border-radius: 50%; background: #ffffff;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22); transition: transform 160ms ease;
}
.dwsd-switchOn .dwsd-thumb { transform: translateX(16px); }

/* ============================== 三层选择 ============================== */
.dwsd-radioNative { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.dwsd-shapeGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px; }
.dwsd-shapeCard {
	position: relative; display: flex; align-items: flex-start; gap: 12px; cursor: pointer;
	padding: 16px; border-radius: 12px;
	background: var(--dwsd-surface-2); border: 1.5px solid var(--dwsd-border);
	transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
}
.dwsd-shapeCard:hover { border-color: var(--dwsd-brand-line); background: var(--dwsd-surface); }
.dwsd-shapeCardOn, .dwsd-shapeCardOn:hover {
	background: var(--dwsd-surface); border-color: var(--dwsd-brand);
	box-shadow: var(--dwsd-brand-ring);
}
.dwsd-shapeCard:has(.dwsd-radioNative:focus-visible), .dwsd-vendorCard:has(.dwsd-radioNative:focus-visible), .dwsd-segItem:has(.dwsd-radioNative:focus-visible) {
	outline: 2px solid var(--dwsd-brand); outline-offset: 2px;
}
.dwsd-shapeIcon {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 38px; height: 38px; border-radius: 10px;
	background: var(--dwsd-surface); color: var(--dwsd-text-3);
	border: 1px solid var(--dwsd-border); transition: all 150ms ease;
}
.dwsd-shapeIconOn { background: var(--dwsd-brand-soft); color: var(--dwsd-brand); border-color: transparent; }
.dwsd-shapeText { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.dwsd-shapeTitleRow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dwsd-shapeTitle { font-size: 14px; font-weight: 620; color: var(--dwsd-text); }
.dwsd-shapeDesc { font-size: 12px; line-height: 1.55; color: var(--dwsd-text-3); }
.dwsd-radioDot {
	position: relative; flex: none; width: 18px; height: 18px; margin-top: 2px;
	border-radius: 50%; border: 1.5px solid var(--dwsd-border-strong); background: var(--dwsd-surface);
}
.dwsd-radioDotOn { border-color: var(--dwsd-brand); }
.dwsd-radioDotOn::after {
	content: ""; position: absolute; inset: 3px; border-radius: 50%; background: var(--dwsd-brand);
}

.dwsd-segBar {
	display: inline-flex; align-self: flex-start; flex-wrap: wrap; gap: 4px;
	padding: 4px; border-radius: 11px; background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);
}
.dwsd-segItem {
	position: relative; display: inline-flex; align-items: center; justify-content: center;
	padding: 7px 16px; border-radius: 8px; cursor: pointer; user-select: none;
	color: var(--dwsd-text-2); font-size: 13px; font-weight: 500;
	transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.dwsd-segItem:hover { color: var(--dwsd-text); }
.dwsd-segItemOn { background: var(--dwsd-surface); color: var(--dwsd-brand); font-weight: 600; box-shadow: var(--dwsd-shadow-sm); }

.dwsd-vendorGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 10px; }
.dwsd-vendorCard {
	position: relative; display: flex; flex-direction: column; gap: 9px; min-width: 0; cursor: pointer;
	padding: 13px 14px; border-radius: 12px;
	background: var(--dwsd-surface-2); border: 1.5px solid var(--dwsd-border);
	transition: border-color 150ms ease, background-color 150ms ease, transform 150ms ease, box-shadow 150ms ease;
}
.dwsd-vendorCard:hover { background: var(--dwsd-surface); border-color: var(--dwsd-brand-line); transform: translateY(-1px); }
.dwsd-vendorCardOn, .dwsd-vendorCardOn:hover {
	background: var(--dwsd-surface); border-color: var(--dwsd-brand);
	box-shadow: 0 4px 14px -6px rgba(82, 121, 244, 0.25);
}
.dwsd-vendorTop { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
.dwsd-vendorBadge {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	border-radius: 9px; border: 1px solid transparent;
	font-size: 12px; font-weight: 700; letter-spacing: -0.02em; line-height: 1;
}
.dwsd-vendorTags { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }
.dwsd-vendorNameRow { display: flex; align-items: center; gap: 7px; min-width: 0; }
.dwsd-vendorName { font-size: 13.5px; font-weight: 620; color: var(--dwsd-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dwsd-savedDot { width: 6px; height: 6px; border-radius: 50%; background: var(--dwsd-ok); flex: none; }
.dwsd-vendorMeta { font-family: var(--dwsd-mono); font-size: 11px; color: var(--dwsd-text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dwsd-vendorReason {
	font-size: 11.5px; line-height: 1.45; color: var(--dwsd-warn-ink);
	display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.dwsd-subDetails { border-top: 1px dashed var(--dwsd-border); padding-top: 10px; }
.dwsd-subDetails > summary {
	cursor: pointer; font-size: 12.5px; color: var(--dwsd-text-3); list-style-position: inside;
	padding: 2px 0; border-radius: 6px; user-select: none;
}
.dwsd-subDetails > summary:hover { color: var(--dwsd-text); }
.dwsd-subDetailsBody { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.dwsd-notice { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dwsd-text-3); }

.dwsd-callout {
	display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 10px;
	background: var(--dwsd-brand-softer); color: var(--dwsd-text-2); font-size: 12.5px; line-height: 1.55;
	border: 1px solid var(--dwsd-brand-line);
}
.dwsd-callout svg { flex: none; margin-top: 2px; color: var(--dwsd-brand); }

.dwsd-templateBox { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 12px; background: var(--dwsd-surface-2); border: 1px dashed var(--dwsd-border); }
.dwsd-templateRow { display: flex; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
.dwsd-templateSelect { flex: 1; min-width: 240px; }
.dwsd-templateReset { flex: none; margin-top: 27px; }
.dwsd-templateChips { display: flex; flex-wrap: wrap; gap: 6px; }
.dwsd-chip {
	appearance: none; cursor: pointer; font: inherit; font-size: 12px; line-height: 1.4;
	padding: 3px 10px; border-radius: 999px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border); color: var(--dwsd-text-2);
	transition: all 130ms ease;
}
.dwsd-chip:hover { border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); }
.dwsd-chipOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 550; }
.dwsd-confirmBox {
	display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
	padding: 10px 12px; border-radius: 9px;
	background: var(--dwsd-warn-soft); border: 1px solid color-mix(in srgb, var(--dwsd-warn) 28%, transparent);
}
.dwsd-confirmText { font-size: 12.5px; color: var(--dwsd-text); line-height: 1.5; flex: 1; min-width: 180px; }
.dwsd-confirmActions { display: flex; align-items: center; gap: 8px; flex: none; }

/* ============================== 高级选项 ============================== */
.dwsd-advanced { padding: 0; gap: 0; }
.dwsd-advancedSummary {
	display: flex; align-items: center; gap: 12px; cursor: pointer; list-style: none;
	padding: 18px 22px; user-select: none; border-radius: var(--dwsd-radius-lg);
}
.dwsd-advancedSummary::-webkit-details-marker { display: none; }
.dwsd-advancedSummary:hover { background: color-mix(in srgb, var(--dwsd-text) 1.5%, transparent); border-radius: var(--dwsd-radius-lg); }
.dwsd-advancedChevron { display: inline-flex; color: var(--dwsd-text-3); transition: transform 160ms ease; flex: none; }
.dwsd-advanced[open] .dwsd-advancedChevron { transform: rotate(90deg); }
.dwsd-advancedTitleWrap { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
.dwsd-advancedBadges { display: inline-flex; align-items: center; gap: 6px; flex: none; }
.dwsd-advancedBody { padding: 0 22px 22px; border-top: 1px solid var(--dwsd-border-subtle); }
.dwsd-advancedBody .dwsd-formGrid { padding-top: 18px; }

/* ============================== 测试结果与吸底操作栏 ============================== */
.dwsd-testCard {
	display: flex; flex-direction: column; gap: 10px;
	padding: 13px 16px; border-radius: 12px; border: 1px solid;
}
.dwsd-testOk { background: var(--dwsd-ok-soft); border-color: color-mix(in srgb, var(--dwsd-ok) 28%, transparent); }
.dwsd-testWarn { background: var(--dwsd-warn-soft); border-color: color-mix(in srgb, var(--dwsd-warn) 30%, transparent); }
.dwsd-testHead { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; min-width: 0; }
.dwsd-testIcon { display: inline-flex; flex: none; }
.dwsd-testOk .dwsd-testIcon { color: var(--dwsd-ok-ink); }
.dwsd-testWarn .dwsd-testIcon { color: var(--dwsd-warn-ink); }
.dwsd-testSummary { font-size: 13px; font-weight: 550; color: var(--dwsd-text); line-height: 1.5; word-break: break-word; flex: 1; min-width: 180px; }
.dwsd-testTarget { font-family: var(--dwsd-mono); font-size: 11.5px; color: var(--dwsd-text-3); }
.dwsd-testPreview {
	margin: 0; padding: 9px 12px; border-radius: 8px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);
	font: inherit; font-size: 12px; line-height: 1.6; color: var(--dwsd-text-2);
	white-space: pre-wrap; word-break: break-word; max-height: 160px; overflow-y: auto;
}

.dwsd-bottomDock { position: sticky; bottom: 12px; z-index: 14; display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
.dwsd-actionBar {
	display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
	padding: 10px 14px; border-radius: 13px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-dock);
}
.dwsd-actionStatus { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.dwsd-actionButtons { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-left: auto; }
.dwsd-dirtyPill {
	display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 500;
	color: var(--dwsd-warn-ink); background: var(--dwsd-warn-soft);
	padding: 4px 11px; border-radius: 999px;
}
.dwsd-dirtyDot { width: 7px; height: 7px; border-radius: 50%; background: var(--dwsd-warn); }
.dwsd-cleanPill { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--dwsd-text-3); padding-left: 2px; }
.dwsd-invalidInline { font-size: 12px; color: var(--dwsd-danger); }
.dwsd-failed {
	margin: 0; padding: 10px 14px; border-radius: 10px;
	background: var(--dwsd-danger-soft); border: 1px solid var(--dwsd-danger-line);
	color: var(--dwsd-danger); font-size: 12.5px; line-height: 1.5; word-break: break-word;
	box-shadow: var(--dwsd-shadow-sm);
}
.dwsd-stateBox {
	display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
	padding: 32px 24px; border-radius: var(--dwsd-radius-lg);
	background: var(--dwsd-surface); border: 1px dashed var(--dwsd-border);
}
.dwsd-status { margin: 0; font-size: 13px; color: var(--dwsd-text-3); }

/* ============================== 插件详情页入口卡片 ============================== */
.dwsd-entryCardWrap { padding: 4px 0 12px; }
.dwsd-entryCard {
	max-width: 680px; display: flex; flex-direction: column; gap: 18px;
	padding: 22px; border-radius: 14px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-card);
}
.dwsd-entryHead { display: flex; align-items: flex-start; gap: 14px; min-width: 0; }
.dwsd-entryMark {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 54px; height: 54px; border-radius: 14px;
	background: var(--dwsd-brand-softer); border: 1px solid var(--dwsd-brand-line);
}
.dwsd-entryText { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.dwsd-entryTitle { margin: 0; font-size: 16px; font-weight: 650; color: var(--dwsd-text); }
.dwsd-entryDesc { margin: 0; font-size: 13px; line-height: 1.6; color: var(--dwsd-text-2); }
.dwsd-entryActions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dwsd-entryHintBox {
	display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 9px;
	background: var(--dwsd-surface-2); color: var(--dwsd-text-3); font-size: 12px; line-height: 1.55;
}
.dwsd-entryHintBox svg { flex: none; margin-top: 2px; color: var(--dwsd-brand); }
.dwsd-inlineFallback .dwsd-shell { height: auto; min-height: 640px; }

/* ============================== 响应式 ============================== */
@media (max-width: 1100px) {
	.dwsd-workarea { padding: 18px 20px 36px; }
	.dwsd-viewHead { top: -18px; }
}
@media (max-width: 900px) {
	.dwsd-shell { display: flex; flex-direction: column; height: auto; min-height: 100%; }
	.dwsd-sidenav {
		position: sticky; top: 0; z-index: 20; flex: none; gap: 10px;
		padding: 12px 14px 10px; border-right: 0; border-bottom: 1px solid var(--dwsd-border);
		background: var(--dwsd-surface); overflow-x: auto; overflow-y: hidden;
	}
	.dwsd-brand { display: none; }
	.dwsd-nav { flex-direction: row; align-items: center; gap: 8px; }
	.dwsd-navGroup { flex-direction: row; align-items: center; gap: 4px; }
	.dwsd-navGroup + .dwsd-navGroup { padding-left: 8px; border-left: 1px solid var(--dwsd-border); }
	.dwsd-navGroupLabel, .dwsd-sideFoot { display: none; }
	.dwsd-navItem { width: auto; white-space: nowrap; padding: 7px 11px; font-size: 12.5px; }
	.dwsd-workarea { overflow: visible; padding: 16px 14px 36px; }
	.dwsd-viewHead { position: static; margin: 0 0 14px; padding: 0 0 12px; }
	.dwsd-viewTitle { font-size: 18px; }
	.dwsd-panel { padding: 16px; }
	.dwsd-advancedSummary { padding: 16px; }
	.dwsd-advancedBody { padding: 0 16px 16px; }
	.dwsd-bottomDock { bottom: 8px; }
}
@media (prefers-reduced-motion: reduce) {
	.dwsd-root *, .dwsd-root *::before, .dwsd-root *::after { transition: none !important; }
}
`;

/** 设置/工作台样式与观测页样式在同一个 style 标签里注入。 */
export const CARD_CSS = BASE_CSS + OBS_CSS;

/** Idempotently install the client stylesheet into the document head. */
export function injectStyles(): void {
	if (typeof document === "undefined") return;
	const tagId = "dsh-web-search-diy/client.css";
	if (document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") !== null) return;
	const tag = document.createElement("style");
	tag.dataset.plugin = ID;
	tag.dataset.pluginCss = tagId;
	tag.textContent = CARD_CSS;
	document.head.appendChild(tag);
}
