/**
 * 观测容器：持有跨视图共享的时间/target/错误码筛选、汇总与存储快照、导入与清空任务，
 * 并按外层工作台的 section 渲染「观测概览 / 搜索记录 / 数据管理」。
 *
 * `section` 由外层工作台导航控制；未传 `section` 时退化为内部自管视图，便于独立复用。
 *
 * @module dsh-web-search-diy/client/obs/page
 */
import * as react from "react";
import type { Filters, StorageStats, SummaryResponse, TimeRange } from "./types.ts";
import { clearObservations, exportUrl, fetchImportStatus, fetchStorage, fetchSummary, startImport, type ImportResult } from "./api.ts";
import { RangePicker } from "./calendar.tsx";
import { DEFAULT_RANGE } from "./range.ts";
import { targetLabelOf } from "./format.ts";
import { Overview } from "./overview.tsx";
import { Records } from "./records.tsx";
import { DataManagement } from "./data.tsx";
import { ErrorBanner } from "./shared.tsx";
import { Icon } from "../icons.tsx";

/** 观测内部三个视图。 */
export type ObsSection = "overview" | "records" | "data";

/** ObsPage props. */
export interface ObsPageProps {
	readonly t: (key: string) => string;
	readonly section?: ObsSection;
	readonly onSectionChange?: (section: ObsSection) => void;
}

/** The observability page container. */
export function ObsPage({ t, section, onSectionChange }: ObsPageProps) {
	const [innerSection, setInnerSection] = react.useState<ObsSection>("overview");
	const activeSection = section ?? innerSection;
	const [range, setRange] = react.useState<TimeRange>(DEFAULT_RANGE);
	/** 导入范围与查询范围互相独立：各自持有自己的值。 */
	const [importRange, setImportRange] = react.useState<TimeRange>(DEFAULT_RANGE);
	const [target, setTarget] = react.useState("");
	const [errorCode, setErrorCode] = react.useState("");
	const [includeTests, setIncludeTests] = react.useState(false);
	const [refreshToken, setRefreshToken] = react.useState(0);
	const [summary, setSummary] = react.useState<SummaryResponse | null>(null);
	const [storage, setStorage] = react.useState<StorageStats | null>(null);
	const [targetOptions, setTargetOptions] = react.useState<readonly string[]>([]);
	const [loading, setLoading] = react.useState(true);
	const [error, setError] = react.useState<string | null>(null);
	const [clearText, setClearText] = react.useState("");
	const [clearing, setClearing] = react.useState(false);
	const [cleared, setCleared] = react.useState<string | null>(null);
	const [importing, setImporting] = react.useState(false);
	const [importProgress, setImportProgress] = react.useState<{ done: number; total: number } | null>(null);
	const [imported, setImported] = react.useState<string | null>(null);

	const filters = react.useMemo<Filters>(() => ({ range, target, includeTests, errorCode }), [range, target, includeTests, errorCode]);

	/** Load the summary and storage stats for the active filters. */
	const load = react.useCallback(async (signal: AbortSignal): Promise<void> => {
		setLoading(true);
		setError(null);
		try {
			const nextSummary = await fetchSummary(filters, signal);
			setSummary(nextSummary);
			/** 存储状态是库级信息，不跟筛选；失败不影响概览。 */
			void fetchStorage(signal).then(setStorage, () => void 0);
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
		void load(controller.signal);
		return () => controller.abort();
	}, [load, refreshToken]);

	/** Reload from the toolbar or the error banner. */
	const refresh = (): void => {
		setRefreshToken((current) => current + 1);
	};

	/** Switch inner section locally and notify the outer workspace so its nav highlight follows. */
	const changeSection = (next: ObsSection): void => {
		setInnerSection(next);
		onSectionChange?.(next);
	};

	/** Clear the target filter from the overview or the records page. */
	const clearTarget = (): void => {
		setTarget("");
	};

	/** Import historical web_search calls from local session logs, then poll its progress. */
	const runImport = async (): Promise<void> => {
		setImporting(true);
		setImported(null);
		setImportProgress(null);
		setError(null);
		try {
			await startImport(importRange);
			for (;;) {
				const status = await fetchImportStatus();
				if (status.state === "running") {
					setImportProgress({ done: status.done, total: status.total });
					await new Promise((resolve) => setTimeout(resolve, 600));
					continue;
				}
				if (status.state === "done" && status.result !== undefined) {
					const result: ImportResult = status.result;
					const done = t("obsImportDone")
						.replace("{sessions}", String(result.sessions))
						.replace("{imported}", String(result.imported))
						.replace("{skipped}", String(result.skipped))
						.replace("{filtered}", String(result.filtered))
						.replace("{identified}", String(result.identified))
						.replace("{updated}", String(result.updated));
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
	const clear = async (): Promise<void> => {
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
	return (
		<div className="dwsd-obs">
			{activeSection === "data"
				? null
				: (
					<div className="dwsd-obs-toolbarCard">
						<div className="dwsd-obs-toolbar">
							<div className="dwsd-obs-toolbarLeft">
								<RangePicker label={t("obsRange")} value={range} onChange={setRange} t={t} />
								<label className="dwsd-obs-filter">
									<span className="dwsd-obs-filterLabel">{t("obsTargetFilter")}</span>
									<select className="dwsd-obs-input" value={target} onChange={(event) => { setTarget(event.target.value); }}>
										<option value="">{t("obsAllTargets")}</option>
										{(target.length > 0 && !targetOptions.includes(target) ? [target, ...targetOptions] : targetOptions).map((value) => <option key={value} value={value}>{targetLabelOf(t, value)}</option>)}
									</select>
								</label>
								<label className="dwsd-obs-check">
									<input type="checkbox" checked={includeTests} onChange={(event) => { setIncludeTests(event.target.checked); }} />
									<span>{t("obsIncludeTests")}</span>
								</label>
							</div>
							<div className="dwsd-obs-toolbarRight">
								<button type="button" className="dwsd-obs-btn" disabled={loading} onClick={refresh}>
									<span className={loading ? "dwsd-spin" : undefined} aria-hidden="true"><Icon name="refresh" size={13} /></span>
									<span>{t(loading ? "obsRefreshing" : "obsRefresh")}</span>
								</button>
								<a className="dwsd-obs-btn" href={exportUrl("jsonl", filters)} download>{t("obsExportJsonl")}</a>
								<a className="dwsd-obs-btn" href={exportUrl("csv", filters)} download>{t("obsExportCsv")}</a>
							</div>
						</div>
						{filtered ? (
							<div className="dwsd-filterChips" role="group" aria-label={t("obsClearFilters")}>
								{target.length > 0 ? (
									<span className="dwsd-filterChip">
										<span>{t("obsTargetFilter")}: {targetLabelOf(t, target)}</span>
										<button type="button" className="dwsd-filterChipX" aria-label={t("obsClearFilters")} onClick={clearTarget}>
											<Icon name="x" size={11} />
										</button>
									</span>
								) : null}
								{errorCode.length > 0 ? (
									<span className="dwsd-filterChip">
										<span>{t("obsErrorFilter")}: {errorCode}</span>
										<button type="button" className="dwsd-filterChipX" aria-label={t("obsClearFilters")} onClick={() => { setErrorCode(""); }}>
											<Icon name="x" size={11} />
										</button>
									</span>
								) : null}
								<button type="button" className="dwsd-obs-link" onClick={() => { setTarget(""); setErrorCode(""); }}>{t("obsClearFilters")}</button>
							</div>
						) : null}
					</div>
				)}
			{activeSection === "overview"
				? <Overview
					t={t}
					summary={summary}
					loading={loading}
					error={error}
					filtered={filtered}
					onRefresh={refresh}
					onOpenTarget={(next) => { setTarget(next); changeSection("records"); }}
					onOpenError={(code) => { setErrorCode(code); changeSection("records"); }}
					onClearFilters={() => { clearTarget(); setErrorCode(""); }}
				/>
				: activeSection === "records"
					? (
						<div className="dwsd-obs-view">
							{error !== null ? <ErrorBanner t={t} message={error} onRetry={refresh} /> : null}
							<Records
								t={t}
								filters={filters}
								targetOptions={targetOptions}
								errorOptions={summary?.topErrors.map((item) => item.code) ?? []}
								refreshToken={refreshToken}
								onResetTarget={clearTarget}
								onErrorCodeChange={setErrorCode}
							/>
						</div>
					)
					: (
						<div className="dwsd-obs-view">
							{error !== null ? <ErrorBanner t={t} message={error} onRetry={refresh} /> : null}
							<DataManagement
								t={t}
								filters={filters}
								storage={storage}
								importRange={importRange}
								onImportRangeChange={setImportRange}
								importing={importing}
								importProgress={importProgress}
								imported={imported}
								onImport={() => { void runImport(); }}
								clearText={clearText}
								onClearTextChange={setClearText}
								clearing={clearing}
								cleared={cleared}
								onClear={() => { void clear(); }}
							/>
						</div>
					)}
		</div>
	);
}
