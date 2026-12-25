/**
 * 数据管理页：本地观测库存储统计、历史会话导入（独立范围与进度条）、
 * 按筛选导出 JSONL/CSV，以及需输入 DELETE 确认的彻底清空。
 *
 * @module dsh-web-search-diy/client/obs/data
 */
import type { Filters, StorageStats, TimeRange } from "./types.ts";
import { exportUrl } from "./api.ts";
import { bytesOf, numberOf, timeOf } from "./format.ts";
import { RangePicker } from "./calendar.tsx";

/** DataManagement props. */
export interface DataManagementProps {
	readonly t: (key: string) => string;
	readonly filters: Filters;
	readonly storage: StorageStats | null;
	readonly importRange: TimeRange;
	readonly onImportRangeChange: (next: TimeRange) => void;
	readonly importing: boolean;
	readonly importProgress: { readonly done: number; readonly total: number } | null;
	readonly imported: string | null;
	readonly onImport: () => void;
	readonly clearText: string;
	readonly onClearTextChange: (text: string) => void;
	readonly clearing: boolean;
	readonly cleared: string | null;
	readonly onClear: () => void;
}

/** The data-management section. */
export function DataManagement(props: DataManagementProps) {
	const { t, storage, importProgress } = props;
	const progressRatio = importProgress !== null && importProgress.total > 0
		? Math.min(1, importProgress.done / importProgress.total)
		: null;
	return (
		<div className="dwsd-obs-dataView">
			<section className="dwsd-obs-panelCard">
				<div className="dwsd-obs-panelHead">
					<h3 className="dwsd-obs-sectionTitle">{t("obsStorage")}</h3>
				</div>
				{storage !== null
					? (
						<div className="dwsd-storageGrid">
							<div className="dwsd-statTile">
								<span className="dwsd-statLabel">{t("obsStorageSize")}</span>
								<span className="dwsd-statValue">{bytesOf(storage.bytes)}</span>
							</div>
							<div className="dwsd-statTile">
								<span className="dwsd-statLabel">{t("obsStorageRows")}</span>
								<span className="dwsd-statValue">{numberOf(storage.rows)}</span>
							</div>
							<div className="dwsd-statTile">
								<span className="dwsd-statLabel">{t("obsStorageSources")}</span>
								<span className="dwsd-statValue">{numberOf(storage.sources)}</span>
							</div>
							<div className="dwsd-statTile dwsd-statTileWide">
								<span className="dwsd-statLabel">{t("obsStorageRange")}</span>
								<span className="dwsd-statValue dwsd-statTime">
									{storage.oldest !== null && storage.newest !== null ? `${timeOf(storage.oldest).slice(0, -3)} ~ ${timeOf(storage.newest).slice(0, -3)}` : "—"}
								</span>
							</div>
						</div>
					)
					: <p className="dwsd-obs-hint">{t("obsNoData")}</p>}
			</section>

			<section className="dwsd-obs-panelCard">
				<div className="dwsd-obs-panelHead">
					<h3 className="dwsd-obs-sectionTitle">{t("obsImport")}</h3>
				</div>
				<p className="dwsd-obs-hint">{t("obsImportHint")}</p>
				<div className="dwsd-dataFormRow">
					<RangePicker className="dwsd-obs-importRange" label={t("obsImportRange")} value={props.importRange} onChange={props.onImportRangeChange} t={t} />
					<button type="button" className="dwsd-obs-btn dwsd-obs-btnPrimary" disabled={props.importing} onClick={props.onImport}>
						{props.importing ? t("obsImporting") : t("obsImport")}
					</button>
				</div>
				{props.importing && importProgress !== null && progressRatio !== null
					? (
						<div className="dwsd-importProgress" role="status">
							<div className="dwsd-meter"><span className="dwsd-meterFill dwsd-meter-brand" style={{ width: `${(progressRatio * 100).toFixed(1)}%` }} /></div>
							<span className="dwsd-obs-hint">{t("obsImportProgress").replace("{done}", String(importProgress.done)).replace("{total}", String(importProgress.total))}</span>
						</div>
					)
					: props.importing
						? <p className="dwsd-obs-hint">{t("obsImporting")}</p>
						: null}
				{props.imported !== null ? <p className="dwsd-dataResultBox" role="status">{props.imported}</p> : null}
			</section>

			<section className="dwsd-obs-panelCard">
				<div className="dwsd-obs-panelHead">
					<h3 className="dwsd-obs-sectionTitle">{t("obsExportTitle")}</h3>
				</div>
				<p className="dwsd-obs-hint">{t("obsExportDesc")}</p>
				<div className="dwsd-dataFormRow">
					<a className="dwsd-obs-btn" href={exportUrl("jsonl", props.filters)} download>{t("obsExportJsonl")}</a>
					<a className="dwsd-obs-btn" href={exportUrl("csv", props.filters)} download>{t("obsExportCsv")}</a>
				</div>
			</section>

			<section className="dwsd-obs-panelCard dwsd-dangerCard">
				<div className="dwsd-obs-panelHead">
					<h3 className="dwsd-obs-sectionTitle dwsd-dangerTitle">{t("obsClear")}</h3>
				</div>
				<p className="dwsd-obs-hint">{t("obsClearHint")}</p>
				<div className="dwsd-dataFormRow">
					<input
						className="dwsd-obs-input dwsd-dangerInput"
						type="text"
						value={props.clearText}
						placeholder={t("obsClearPlaceholder")}
						onChange={(event) => { props.onClearTextChange(event.target.value); }}
					/>
					<button
						type="button"
						className="dwsd-obs-btn dwsd-btnDanger"
						disabled={props.clearText !== "DELETE" || props.clearing}
						onClick={props.onClear}
					>
						{t(props.clearing ? "obsClearing" : "obsClear")}
					</button>
				</div>
				{props.cleared !== null ? <p className="dwsd-dataResultBox" role="status">{props.cleared}</p> : null}
			</section>
		</div>
	);
}
