/**
 * 观测页样式，`dwsd-obs-*` 与相关辅助前缀；由 `styles.ts` 与工作台样式合并注入。
 * 变量继承 `.dwsd-root` 上的 `--dwsd-*` 主题 token，深浅色自动适配。
 *
 * @module dsh-web-search-diy/client/obs/styles
 */
export const OBS_CSS = `
.dwsd-obs { display: flex; flex-direction: column; gap: 14px; min-width: 0; padding-bottom: 20px; }
.dwsd-spin { display: inline-flex; animation: dwsd-spin 1s linear infinite; }
@keyframes dwsd-spin { to { transform: rotate(360deg); } }

/* 筛选工具条 */
.dwsd-obs-toolbarCard {
	display: flex; flex-direction: column; gap: 0;
	padding: 12px 14px; border-radius: var(--dwsd-radius);
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-sm);
}
.dwsd-obs-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px 14px; flex-wrap: wrap; }
.dwsd-obs-toolbarLeft, .dwsd-obs-toolbarRight { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.dwsd-obs-toolbarRight { margin-left: auto; }
.dwsd-obs-filter { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.dwsd-obs-filterLabel { color: var(--dwsd-text-3); font-size: 12px; white-space: nowrap; }
.dwsd-obs-input {
	height: 32px; padding: 0 10px; min-width: 0;
	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;
	background: var(--dwsd-input-bg); color: var(--dwsd-text);
	font: inherit; font-size: 12.5px; line-height: 1.4;
	transition: border-color 140ms ease, box-shadow 140ms ease;
}
.dwsd-obs-input:hover:not(:disabled) { border-color: var(--dwsd-brand-line); }
.dwsd-obs-input:focus, .dwsd-obs-input:focus-visible { outline: none; border-color: var(--dwsd-brand); box-shadow: var(--dwsd-brand-ring); }
.dwsd-obs-input::placeholder { color: var(--dwsd-text-3); opacity: 0.8; }
select.dwsd-obs-input { cursor: pointer; max-width: 210px; }
.dwsd-obs-check {
	display: inline-flex; align-items: center; gap: 6px; cursor: pointer; user-select: none;
	height: 32px; padding: 0 10px; border-radius: 8px;
	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border);
	color: var(--dwsd-text-2); font-size: 12.5px; white-space: nowrap;
}
.dwsd-obs-check:hover { border-color: var(--dwsd-brand-line); }
.dwsd-obs-check input { accent-color: var(--dwsd-btn-bg); margin: 0; width: 13px; height: 13px; }

.dwsd-obs-btn {
	appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
	height: 32px; padding: 0 11px; border-radius: 8px;
	border: 1px solid var(--dwsd-border); background: var(--dwsd-surface);
	color: var(--dwsd-text-2); font: inherit; font-size: 12.5px; font-weight: 500; line-height: 1;
	text-decoration: none; white-space: nowrap; cursor: pointer;
	transition: background-color 130ms ease, color 130ms ease, border-color 130ms ease;
}
.dwsd-obs-btn:hover:not(:disabled) { background: var(--dwsd-hover); color: var(--dwsd-text); border-color: var(--dwsd-border-strong); }
.dwsd-obs-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.dwsd-obs-btnPrimary {
	background: var(--dwsd-btn-bg) !important; border-color: transparent !important; color: var(--dwsd-btn-ink) !important;
}
.dwsd-obs-btnPrimary:hover:not(:disabled) { background: var(--dwsd-btn-hover) !important; }
.dwsd-obs-link {
	appearance: none; border: 0; background: transparent; padding: 0; cursor: pointer;
	color: var(--dwsd-brand); font: inherit; font-size: 12.5px; font-weight: 500; white-space: nowrap;
}
.dwsd-obs-link:hover { text-decoration: underline; }

.dwsd-filterChips {
	display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
	margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--dwsd-border-subtle);
}
.dwsd-filterChip {
	display: inline-flex; align-items: center; gap: 4px;
	padding: 3px 5px 3px 10px; border-radius: 999px;
	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);
	font-size: 12px; font-weight: 500; line-height: 1.5;
}
.dwsd-filterChipX {
	display: inline-flex; align-items: center; justify-content: center;
	width: 20px; height: 20px; border: 0; border-radius: 50%;
	background: transparent; color: inherit; cursor: pointer; padding: 0;
}
.dwsd-filterChipX:hover { background: color-mix(in srgb, var(--dwsd-brand) 18%, transparent); }

/* 布局与面板卡 */
.dwsd-obs-view { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.dwsd-obs-content { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.dwsd-obs-panelCard {
	display: flex; flex-direction: column; gap: 12px; min-width: 0;
	padding: 16px 18px; border-radius: var(--dwsd-radius-lg);
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-card);
}
.dwsd-obs-panelHead { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; }
.dwsd-obs-sectionTitle { margin: 0; color: var(--dwsd-text); font-size: 14px; font-weight: 620; line-height: 1.4; }
.dwsd-obs-caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* 指标卡 */
.dwsd-obs-heroGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.dwsd-obs-card {
	display: flex; flex-direction: column; gap: 8px; min-width: 0;
	border-radius: var(--dwsd-radius-lg); background: var(--dwsd-surface);
	border: 1px solid var(--dwsd-border); padding: 16px 18px;
}
.dwsd-obs-cardHero {
	position: relative; overflow: hidden;
	box-shadow: var(--dwsd-shadow-card);
	background:
		radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--dwsd-brand) 7%, transparent), transparent 60%),
		var(--dwsd-surface);
	transition: border-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;
}
.dwsd-obs-cardHero:hover { border-color: var(--dwsd-brand-line); box-shadow: var(--dwsd-shadow-pop); transform: translateY(-1px); }
.dwsd-obs-cardTop { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dwsd-obs-cardLabel { color: var(--dwsd-text-3); font-size: 12.5px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dwsd-obs-cardIcon {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 26px; height: 26px; border-radius: 8px;
	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);
}
.dwsd-obs-cardValue { color: var(--dwsd-text); font-size: 30px; font-weight: 680; line-height: 1.15; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.dwsd-obs-cardSub { color: var(--dwsd-text-3); font-size: 12px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.dwsd-obs-qualityGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.dwsd-obs-cardQuality {
	padding: 12px 14px; border-radius: 10px; gap: 8px;
	background: var(--dwsd-surface-2); border-color: var(--dwsd-border-subtle);
}
.dwsd-obs-qualityValue { color: var(--dwsd-text); font-size: 21px; font-weight: 650; line-height: 1.2; font-variant-numeric: tabular-nums; }
.dwsd-meter { display: block; width: 100%; height: 5px; border-radius: 999px; background: color-mix(in srgb, var(--dwsd-text) 8%, transparent); overflow: hidden; }
.dwsd-meterFill { display: block; height: 100%; border-radius: inherit; transition: width 300ms ease; }
.dwsd-meter-brand { background: var(--dwsd-brand); }
.dwsd-meter-ok { background: var(--dwsd-ok); }
.dwsd-meter-warn { background: var(--dwsd-warn); }

/* 表格 */
.dwsd-obs-tableWrap { overflow-x: auto; border: 1px solid var(--dwsd-border-subtle); border-radius: 10px; }
.dwsd-obs-table.dwsd-errTable { min-width: 0; width: 100%; table-layout: fixed; }
.dwsd-errTable th.dwsd-errCountCol { width: 52px; }
.dwsd-errTable td.dwsd-obs-targetCell { overflow: hidden; text-overflow: ellipsis; }
.dwsd-errTable td.dwsd-obs-queryCell { max-width: 0; width: auto; }
.dwsd-bottomDock .dwsd-testPreview { max-height: 96px; }
.dwsd-bottomDock .dwsd-testCard { box-shadow: var(--dwsd-shadow-dock); }
.dwsd-obs-table { border-collapse: collapse; width: 100%; min-width: 600px; font-size: 12.5px; line-height: 1.5; }
.dwsd-obs-table th {
	background: var(--dwsd-surface-2); color: var(--dwsd-text-3);
	font-size: 12px; font-weight: 550; text-align: left;
	padding: 9px 12px; border-bottom: 1px solid var(--dwsd-border-subtle); white-space: nowrap;
}
.dwsd-obs-table td { padding: 10px 12px; color: var(--dwsd-text); border-bottom: 1px solid var(--dwsd-border-subtle); vertical-align: middle; }
.dwsd-obs-table tbody tr:last-child td { border-bottom: 0; }
.dwsd-obs-num { text-align: right; font-variant-numeric: tabular-nums; }
.dwsd-obs-table th.dwsd-obs-num { text-align: right; }
.dwsd-obs-clickable { cursor: pointer; transition: background-color 120ms ease; }
.dwsd-obs-clickable:hover td { background: var(--dwsd-hover); }
.dwsd-obs-openRow td { background: var(--dwsd-brand-softer); }
.dwsd-obs-clickable:focus-visible { outline: 2px solid var(--dwsd-brand); outline-offset: -2px; }
.dwsd-obs-targetCell { font-family: var(--dwsd-mono); font-size: 12px; white-space: nowrap; color: var(--dwsd-text); }
.dwsd-obs-timeCell { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--dwsd-text-3); font-size: 12px; }
.dwsd-obs-queryCell { max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dwsd-obs-chevronCell { width: 30px; padding-right: 0 !important; color: var(--dwsd-text-3); }
.dwsd-chevronClosed, .dwsd-chevronOpen { display: inline-flex; transition: transform 150ms ease; }
.dwsd-chevronOpen { transform: rotate(90deg); color: var(--dwsd-brand); }
.dwsd-obs-okText { color: var(--dwsd-ok-ink) !important; font-weight: 550; }
.dwsd-obs-warnText { color: var(--dwsd-warn-ink) !important; font-weight: 550; }
.dwsd-obs-errText { color: var(--dwsd-danger) !important; font-weight: 550; }

.dwsd-obs-twoCol { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 14px; align-items: start; }
.dwsd-obs-miniEmpty {
	display: flex; align-items: center; gap: 12px; padding: 14px;
	border-radius: 10px; background: var(--dwsd-ok-soft);
}
.dwsd-obs-miniEmptyIcon {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 34px; height: 34px; border-radius: 50%; background: var(--dwsd-surface);
}
.dwsd-obs-emptyTitle { margin: 0 0 3px; color: var(--dwsd-text); font-size: 13px; font-weight: 600; line-height: 1.4; }

.dwsd-hostList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 11px; }
.dwsd-hostItem { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dwsd-hostRow { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 12.5px; }
.dwsd-hostRank { width: 18px; flex: none; font-size: 11px; color: var(--dwsd-text-3); font-variant-numeric: tabular-nums; }
.dwsd-hostName { flex: 1; min-width: 0; font-family: var(--dwsd-mono); font-size: 12px; color: var(--dwsd-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dwsd-hostCount { font-variant-numeric: tabular-nums; font-size: 12px; color: var(--dwsd-text-2); }
.dwsd-hostShare { width: 42px; flex: none; text-align: right; font-variant-numeric: tabular-nums; font-size: 11.5px; color: var(--dwsd-text-3); }
.dwsd-hostMeter { height: 4px; margin-left: 26px; width: calc(100% - 26px); }

/* 状态胶囊 */
.dwsd-obs-status {
	display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;
	padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 550; line-height: 1.5;
}
.dwsd-pillOk { background: var(--dwsd-ok-soft); color: var(--dwsd-ok-ink); }
.dwsd-pillBad, .dwsd-obs-statusFail { background: var(--dwsd-danger-soft); color: var(--dwsd-danger); }
.dwsd-obs-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: currentColor; }

/* 记录筛选与详情 */
.dwsd-obs-recordsBar {
	display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
	padding: 11px 14px; border-radius: var(--dwsd-radius);
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
}
.dwsd-statusSeg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 9px; background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle); }
.dwsd-statusBtn {
	appearance: none; border: 0; background: transparent; cursor: pointer;
	padding: 4px 12px; border-radius: 6px; color: var(--dwsd-text-2);
	font: inherit; font-size: 12px; font-weight: 500; line-height: 1.4; white-space: nowrap;
	transition: background-color 130ms ease, color 130ms ease;
}
.dwsd-statusBtn:hover { color: var(--dwsd-text); }
.dwsd-statusBtnOn, .dwsd-statusBtnOn:hover { background: var(--dwsd-surface); color: var(--dwsd-brand); font-weight: 600; box-shadow: var(--dwsd-shadow-sm); }
.dwsd-obs-searchWrap { position: relative; display: flex; align-items: center; flex: 1; min-width: 200px; max-width: 420px; }
.dwsd-obs-searchIcon { position: absolute; left: 10px; display: inline-flex; color: var(--dwsd-text-3); pointer-events: none; }
.dwsd-obs-searchInput { width: 100%; padding-left: 31px; padding-right: 28px; }
.dwsd-obs-searchInput::-webkit-search-cancel-button { display: none; }
.dwsd-obs-searchClear {
	position: absolute; right: 5px; display: inline-flex; align-items: center; justify-content: center;
	width: 22px; height: 22px; border: 0; border-radius: 6px;
	background: transparent; color: var(--dwsd-text-3); cursor: pointer; padding: 0;
}
.dwsd-obs-searchClear:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }

.dwsd-obs-recordsWrap { border-color: var(--dwsd-border); background: var(--dwsd-surface); border-radius: var(--dwsd-radius-lg); }
.dwsd-obs-detailRow td { height: auto; padding: 0; background: color-mix(in srgb, var(--dwsd-brand) 3%, var(--dwsd-surface-2)); border-bottom: 1px solid var(--dwsd-border); }
.dwsd-obs-detail { display: flex; flex-direction: column; gap: 13px; padding: 16px 20px; font-size: 12.5px; line-height: 1.55; }
.dwsd-detailHeadRow { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.dwsd-obs-detailQuery { margin: 0; color: var(--dwsd-text); font-size: 13px; font-weight: 500; word-break: break-word; flex: 1; min-width: 200px; }
.dwsd-obs-detailQuery strong { color: var(--dwsd-text-3); font-weight: 500; margin-right: 6px; }
.dwsd-obs-detailActions { display: flex; gap: 8px; justify-content: flex-end; flex: none; }
.dwsd-obs-errorBox {
	padding: 9px 12px; border-radius: 8px;
	background: var(--dwsd-danger-soft); border-left: 3px solid var(--dwsd-danger);
}
.dwsd-obs-detailError { margin: 0; color: var(--dwsd-danger); word-break: break-word; font-size: 12.5px; }
.dwsd-detailChips { display: flex; flex-wrap: wrap; gap: 7px; }
.dwsd-detailChip {
	display: inline-flex; align-items: center; gap: 6px;
	padding: 3px 9px; border-radius: 7px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);
	color: var(--dwsd-text-2); font-size: 11.5px; font-variant-numeric: tabular-nums;
}
.dwsd-detailChip em { font-style: normal; color: var(--dwsd-text-3); }
.dwsd-detailChip code { font-family: var(--dwsd-mono); font-size: 11px; }
.dwsd-detailChipWarn { background: var(--dwsd-warn-soft); border-color: transparent; color: var(--dwsd-warn-ink); }
.dwsd-detailBlock { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.dwsd-obs-detailTitle { margin: 0; color: var(--dwsd-text-2); font-size: 12.5px; font-weight: 600; }
.dwsd-obs-answer {
	margin: 0; padding: 11px 14px; border-radius: 9px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);
	color: var(--dwsd-text); font: inherit; font-size: 12.5px; line-height: 1.7;
	white-space: pre-wrap; word-break: break-word; max-height: 260px; overflow-y: auto;
}
.dwsd-obs-sourceList { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.dwsd-obs-sourceItem {
	display: flex; flex-direction: column; gap: 6px; min-width: 0;
	padding: 10px 12px; border-radius: 9px;
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border-subtle);
}
.dwsd-obs-sourceHead { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.dwsd-sourceDot {
	display: inline-flex; align-items: center; justify-content: center; flex: none;
	width: 20px; height: 20px; border-radius: 6px;
	background: var(--dwsd-brand-soft); color: var(--dwsd-brand);
	font-size: 10px; font-weight: 700;
}
.dwsd-obs-sourceTitle { color: var(--dwsd-brand); font-size: 12.5px; font-weight: 550; line-height: 1.5; word-break: break-word; text-decoration: none; }
.dwsd-obs-sourceTitle:hover { text-decoration: underline; }
.dwsd-obs-sourceHost { color: var(--dwsd-text-3); font-family: var(--dwsd-mono); font-size: 11.5px; word-break: break-all; }
.dwsd-obs-marks { display: inline-flex; gap: 4px; flex-wrap: wrap; }
.dwsd-obs-mark { background: var(--dwsd-surface-2); color: var(--dwsd-text-2); border-radius: 999px; padding: 0 7px; font-size: 11px; line-height: 18px; white-space: nowrap; }
.dwsd-obs-sourceHash { margin-left: auto; color: var(--dwsd-text-3); font-family: var(--dwsd-mono); font-size: 11px; }
.dwsd-obs-sourceText { margin: 0; color: var(--dwsd-text-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; max-height: 96px; overflow: hidden; }
.dwsd-obs-hint { margin: 0; color: var(--dwsd-text-3); font-size: 12px; line-height: 1.6; }

/* 分页 */
.dwsd-obs-pager { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; padding: 4px 2px; font-size: 12px; line-height: 1.5; }
.dwsd-obs-totalText { margin-right: auto; color: var(--dwsd-text-3); font-size: 12px; font-variant-numeric: tabular-nums; }
.dwsd-obs-pageNav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.dwsd-obs-pageBtn, .dwsd-obs-pageArrow {
	appearance: none; display: inline-flex; align-items: center; justify-content: center;
	min-width: 30px; height: 30px; padding: 0 7px;
	border: 1px solid var(--dwsd-border); border-radius: 7px;
	background: var(--dwsd-surface); color: var(--dwsd-text-2);
	font: inherit; font-size: 12px; line-height: 1.5; font-variant-numeric: tabular-nums; cursor: pointer;
}
.dwsd-obs-pageBtn:hover:not(:disabled), .dwsd-obs-pageArrow:hover:not(:disabled) { border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); }
.dwsd-obs-pageBtnOn, .dwsd-obs-pageBtnOn:hover:not(:disabled) { border-color: var(--dwsd-brand); background: var(--dwsd-brand-soft); color: var(--dwsd-brand); font-weight: 600; }
.dwsd-obs-pageBtn:disabled, .dwsd-obs-pageArrow:disabled { opacity: 0.4; cursor: not-allowed; }
.dwsd-obs-pageGap { min-width: 18px; text-align: center; color: var(--dwsd-text-3); }
.dwsd-obs-pageSize { width: 104px; }
.dwsd-obs-pageJump { display: inline-flex; align-items: center; gap: 5px; color: var(--dwsd-text-3); white-space: nowrap; }
.dwsd-obs-pageJumpInput { width: 58px; }

/* 空状态 / 骨架 / 横幅 / toast */
.dwsd-obs-empty {
	display: flex; flex-direction: column; align-items: center; gap: 6px;
	padding: 38px 20px; text-align: center;
	border: 1px dashed var(--dwsd-border-strong); border-radius: var(--dwsd-radius-lg);
	background: var(--dwsd-surface);
}
.dwsd-obs-emptyIcon {
	display: inline-flex; align-items: center; justify-content: center;
	width: 46px; height: 46px; border-radius: 13px;
	background: var(--dwsd-brand-soft); color: var(--dwsd-brand); margin-bottom: 4px;
}
.dwsd-obs-empty .dwsd-obs-emptyTitle { font-size: 14px; margin-top: 2px; }
.dwsd-obs-empty .dwsd-obs-btn { margin-top: 8px; }
.dwsd-obs-skeletonRows { display: flex; flex-direction: column; gap: 8px; }
.dwsd-obs-skeleton { display: block; border-radius: 7px; background: var(--dwsd-surface-3); animation: dwsd-obs-pulse 1.2s ease-in-out infinite; }
.dwsd-obs-skeletonLabel { width: 55%; height: 12px; }
.dwsd-obs-skeletonValue { width: 75%; height: 28px; }
.dwsd-obs-skeletonRow { width: 100%; height: 42px; }
@keyframes dwsd-obs-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.95; } }
.dwsd-obs-banner {
	display: flex; align-items: center; gap: 10px; justify-content: space-between;
	border: 1px solid var(--dwsd-danger-line); background: var(--dwsd-danger-soft);
	border-radius: 10px; padding: 10px 14px;
}
.dwsd-obs-bannerText { color: var(--dwsd-danger); font-size: 12.5px; line-height: 1.5; min-width: 0; word-break: break-word; }
.dwsd-obs-toast {
	position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
	background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground);
	border-radius: 9px; padding: 8px 16px; font-size: 12.5px; line-height: 1.5; z-index: 60; pointer-events: none;
	box-shadow: var(--dwsd-shadow-pop);
}

/* 时间范围下拉（预设 + 月历） */
.dwsd-obs-range { position: relative; }
.dwsd-obs-rangeTrigger {
	appearance: none; display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px;
	border: 1px solid var(--dwsd-border-strong); border-radius: 8px;
	background: var(--dwsd-input-bg); color: var(--dwsd-text);
	font: inherit; font-size: 12.5px; line-height: 1.5; cursor: pointer; white-space: nowrap;
}
.dwsd-obs-rangeTrigger:hover { border-color: var(--dwsd-brand-line); }
.dwsd-obs-rangeCaret { display: inline-flex; color: var(--dwsd-text-3); font-size: 10px; }
.dwsd-obs-cal {
	position: absolute; top: calc(100% + 6px); left: 0; z-index: 50; width: 284px;
	padding: 12px; border: 1px solid var(--dwsd-border); border-radius: 12px;
	background: var(--dwsd-surface); box-shadow: var(--dwsd-shadow-pop);
	display: flex; flex-direction: column; gap: 10px;
}
.dwsd-obs-calPresets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.dwsd-obs-calPreset {
	appearance: none; border: 1px solid var(--dwsd-border); border-radius: 7px; background: var(--dwsd-surface);
	color: var(--dwsd-text-2); font: inherit; font-size: 12px; line-height: 1.5; padding: 5px 4px; cursor: pointer; white-space: nowrap;
}
.dwsd-obs-calPreset:hover { color: var(--dwsd-text); border-color: var(--dwsd-brand-line); }
.dwsd-obs-calPreset.dwsd-obs-calPresetOn { background: var(--dwsd-brand-soft); border-color: var(--dwsd-brand-line); color: var(--dwsd-brand); font-weight: 600; }
.dwsd-obs-calHead { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.dwsd-obs-calTitle { color: var(--dwsd-text); font-size: 12.5px; font-weight: 600; }
.dwsd-obs-calNav {
	appearance: none; border: 0; border-radius: 6px; background: transparent; color: var(--dwsd-text-2);
	cursor: pointer; font: inherit; font-size: 16px; line-height: 1; width: 26px; height: 26px;
	display: inline-flex; align-items: center; justify-content: center; padding: 0;
}
.dwsd-obs-calNav:hover { background: var(--dwsd-hover); color: var(--dwsd-text); }
.dwsd-obs-calWeek, .dwsd-obs-calGrid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
.dwsd-obs-calWeek { color: var(--dwsd-text-3); font-size: 11px; text-align: center; }
.dwsd-obs-calDay {
	appearance: none; border: 1px solid transparent; border-radius: 7px; background: transparent;
	color: var(--dwsd-text); cursor: pointer; font: inherit; font-size: 12px; height: 30px; padding: 0; font-variant-numeric: tabular-nums;
}
.dwsd-obs-calDay:hover { background: var(--dwsd-hover); }
.dwsd-obs-calDayOut { color: var(--dwsd-text-3); opacity: 0.55; }
.dwsd-obs-calDayInRange, .dwsd-obs-calDayInRange:hover { background: var(--dwsd-brand-soft); border-radius: 0; }
.dwsd-obs-calDayOn, .dwsd-obs-calDayOn:hover { background: var(--dwsd-btn-bg); color: #ffffff; font-weight: 600; }
.dwsd-obs-calFoot { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--dwsd-border-subtle); padding-top: 8px; }
.dwsd-obs-calActions { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.dwsd-obs-calHint { color: var(--dwsd-text-3); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* 趋势图 */
.dwsd-obs-chart { position: relative; min-width: 0; }
.dwsd-obs-chart svg { display: block; width: 100%; height: 184px; overflow: visible; }
.dwsd-obs-chartGrid { stroke: var(--dwsd-border-subtle); stroke-width: 1; }
.dwsd-obs-chartAxis { stroke: var(--dwsd-border); stroke-width: 1; }
.dwsd-obs-chartSuccess { fill: none; stroke: var(--dwsd-brand); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.dwsd-obs-chartP95 { fill: none; stroke: var(--dwsd-warn-ink); stroke-width: 1.8; stroke-dasharray: 5 4; stroke-linecap: round; opacity: 0.85; }
.dwsd-obs-chartDot { fill: var(--dwsd-brand); stroke: var(--dwsd-surface); stroke-width: 1.5; }
.dwsd-obs-chartErrors { fill: var(--dwsd-danger); opacity: 0.22; }
.dwsd-obs-chartHit { fill: transparent; }
.dwsd-obs-chartHit:hover { fill: var(--dwsd-brand-softer); }
.dwsd-obs-chartTicks { display: flex; justify-content: space-between; color: var(--dwsd-text-3); font-size: 11px; padding: 4px 28px 0; font-variant-numeric: tabular-nums; }
.dwsd-obs-chartTip {
	position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
	background: var(--dwsd-surface); border: 1px solid var(--dwsd-border);
	box-shadow: var(--dwsd-shadow-pop);
	border-radius: 8px; padding: 7px 11px; display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;
	font-size: 12px; color: var(--dwsd-text); pointer-events: none; white-space: nowrap; font-variant-numeric: tabular-nums; z-index: 3;
}
.dwsd-obs-chartEmpty { display: flex; flex-direction: column; gap: 4px; align-items: center; }
.dwsd-obs-chartEmpty svg { height: 120px; }
.dwsd-obs-legend { display: inline-flex; gap: 14px; color: var(--dwsd-text-2); font-size: 12px; flex-wrap: wrap; }
.dwsd-obs-legendItem { display: inline-flex; align-items: center; gap: 5px; }
.dwsd-obs-legendLine { width: 16px; height: 2px; display: inline-block; background: var(--dwsd-brand); border-radius: 2px; }
.dwsd-obs-legendP95 { height: 0; background: transparent; border-top: 2px dashed var(--dwsd-warn-ink); }
.dwsd-obs-legendBar { width: 8px; height: 8px; display: inline-block; border-radius: 2px; background: var(--dwsd-danger); opacity: 0.45; }

/* 数据管理 */
.dwsd-obs-dataView { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.dwsd-storageGrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.dwsd-statTile {
	display: flex; flex-direction: column; gap: 6px; min-width: 0;
	padding: 13px 15px; border-radius: 10px;
	background: var(--dwsd-surface-2); border: 1px solid var(--dwsd-border-subtle);
}
.dwsd-statLabel { font-size: 12px; color: var(--dwsd-text-3); }
.dwsd-statValue { font-size: 21px; font-weight: 650; color: var(--dwsd-text); font-variant-numeric: tabular-nums; line-height: 1.25; }
.dwsd-statTime { font-size: 12px; font-family: var(--dwsd-mono); font-weight: 500; line-height: 1.5; word-break: break-word; }
.dwsd-dataFormRow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.dwsd-importProgress { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.dwsd-dataResultBox {
	margin: 0; padding: 10px 12px; border-radius: 9px;
	background: var(--dwsd-ok-soft); color: var(--dwsd-text);
	font-size: 12.5px; line-height: 1.65; word-break: break-word;
}
.dwsd-dangerCard { border-color: var(--dwsd-danger-line); }
.dwsd-dangerTitle { color: var(--dwsd-danger) !important; }
.dwsd-dangerInput { width: 210px; }
.dwsd-btnDanger { color: var(--dwsd-danger); border-color: var(--dwsd-danger-line); background: var(--dwsd-danger-soft); }
.dwsd-btnDanger:hover:not(:disabled) { background: var(--dwsd-danger) !important; border-color: var(--dwsd-danger) !important; color: #ffffff !important; }

@media (max-width: 760px) {
	.dwsd-obs-colSummary { display: none; }
	.dwsd-obs-toolbarRight { margin-left: 0; width: 100%; }
	.dwsd-obs-queryCell { max-width: 170px; }
	.dwsd-obs-detail { padding: 14px; }
	.dwsd-obs-cal { width: 268px; }
}
@media (prefers-reduced-motion: reduce) {
	.dwsd-obs-skeleton, .dwsd-spin { animation: none !important; }
}
`;
