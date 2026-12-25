/**
 * 观测概览：4 张核心 KPI 卡、5 张带来源质量进度条的指标卡、渐变趋势图、
 * Target 排行全宽表，以及失败码与来源域名双列卡片。
 *
 * @module dsh-web-search-diy/client/obs/overview
 */
import type { SummaryResponse } from "./types.ts";
import { durationOf, numberOf, percentOf, queryOf, targetLabelOf } from "./format.ts";
import { TrendChart } from "./charts.tsx";
import { EmptyState, ErrorBanner, MetricCard, MetricSkeleton, QualityCard, TableSkeleton } from "./shared.tsx";
import { Icon } from "../icons.tsx";

/** Overview props. */
export interface OverviewProps {
	readonly t: (key: string) => string;
	readonly summary: SummaryResponse | null;
	readonly loading: boolean;
	readonly error: string | null;
	/** True when a target or error filter is active, so an empty result explains itself. */
	readonly filtered: boolean;
	readonly onRefresh: () => void;
	readonly onOpenTarget: (target: string) => void;
	readonly onOpenError: (code: string) => void;
	readonly onClearFilters: () => void;
}

/** The target ranking table. */
function TargetRanking({ t, summary, onOpenTarget }: { t: (key: string) => string; summary: SummaryResponse; onOpenTarget: (target: string) => void }) {
	if (summary.byTarget.length === 0) return null;
	return (
		<section className="dwsd-obs-panelCard">
			<div className="dwsd-obs-panelHead">
				<h3 className="dwsd-obs-sectionTitle">{t("obsTargetRanking")}</h3>
				<span className="dwsd-obs-hint">{t("clickRowHint")}</span>
			</div>
			<div className="dwsd-obs-tableWrap dwsd-obs-tableCardless">
				<table className="dwsd-obs-table">
					<caption className="dwsd-obs-caption">{t("obsTargetRanking")}</caption>
					<thead>
						<tr>
							<th scope="col">{t("obsTableTarget")}</th>
							<th scope="col" className="dwsd-obs-num">{t("obsMetricCount")}</th>
							<th scope="col" className="dwsd-obs-num">{t("obsMetricSuccess")}</th>
							<th scope="col" className="dwsd-obs-num">{t("obsMetricP95")}</th>
							<th scope="col" className="dwsd-obs-num">{t("obsMetricSources")}</th>
							<th scope="col" className="dwsd-obs-num dwsd-obs-colSummary">{t("obsMetricSummary")}</th>
							<th scope="col" className="dwsd-obs-num">{t("obsTableErrors")}</th>
						</tr>
					</thead>
					<tbody>
						{summary.byTarget.map((row) => (
							<tr
								key={row.target}
								className="dwsd-obs-clickable"
								tabIndex={0}
								onClick={() => { onOpenTarget(row.target); }}
								onKeyDown={(event) => {
									if (event.key === "Enter" || event.key === " ") {
										event.preventDefault();
										onOpenTarget(row.target);
									}
								}}
							>
								<td className="dwsd-obs-targetCell">{targetLabelOf(t, row.target)}</td>
								<td className="dwsd-obs-num">{numberOf(row.count)}</td>
								<td className={`dwsd-obs-num ${row.successRate < 0.9 ? "dwsd-obs-warnText" : "dwsd-obs-okText"}`}>{percentOf(row.successRate)}</td>
								<td className="dwsd-obs-num">{durationOf(row.p95)}</td>
								<td className="dwsd-obs-num">{numberOf(row.avgSources, 1)}</td>
								<td className="dwsd-obs-num dwsd-obs-colSummary">{percentOf(row.summaryCoverage)}</td>
								<td className={`dwsd-obs-num${row.errorCount > 0 ? " dwsd-obs-errText" : ""}`}>{row.errorCount > 0 ? numberOf(row.errorCount) : "—"}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

/** The failure-code ranking; clicking a row opens the records view filtered by that code. */
function ErrorRanking({ t, summary, onOpenError }: { t: (key: string) => string; summary: SummaryResponse; onOpenError: (code: string) => void }) {
	return (
		<section className="dwsd-obs-panelCard">
			<div className="dwsd-obs-panelHead">
				<h3 className="dwsd-obs-sectionTitle">{t("obsErrorRanking")}</h3>
				{summary.topErrors.length > 0 ? <span className="dwsd-tag dwsd-tagBad">{summary.topErrors.length}</span> : null}
			</div>
			{summary.topErrors.length === 0 ? (
				<div className="dwsd-obs-miniEmpty">
					<span className="dwsd-obs-miniEmptyIcon dwsd-obs-okText"><Icon name="check" size={18} /></span>
					<div>
						<p className="dwsd-obs-emptyTitle">{t("noErrorsTitle")}</p>
						<p className="dwsd-obs-hint">{t("noErrorsHint")}</p>
					</div>
				</div>
			) : (
				<div className="dwsd-obs-tableWrap dwsd-obs-tableCardless">
					<table className="dwsd-obs-table dwsd-errTable">
						<caption className="dwsd-obs-caption">{t("obsErrorRanking")}</caption>
						<colgroup>
							<col style={{ width: "50%" }} />
							<col style={{ width: 54 }} />
							<col />
						</colgroup>
						<thead>
							<tr>
								<th scope="col">{t("obsErrorCode")}</th>
								<th scope="col" className="dwsd-obs-num dwsd-errCountCol">{t("obsErrorCount")}</th>
								<th scope="col">{t("obsErrorLastMessage")}</th>
							</tr>
						</thead>
						<tbody>
							{summary.topErrors.map((row) => (
								<tr
									key={row.code}
									className="dwsd-obs-clickable"
									tabIndex={0}
									onClick={() => { onOpenError(row.code); }}
									onKeyDown={(event) => {
										if (event.key === "Enter" || event.key === " ") {
											event.preventDefault();
											onOpenError(row.code);
										}
									}}
								>
									<td className="dwsd-obs-targetCell" title={row.code}>{row.code}</td>
									<td className="dwsd-obs-num dwsd-obs-errText">{numberOf(row.count)}</td>
									<td className="dwsd-obs-queryCell" title={row.lastMessage}>{queryOf(row.lastMessage, 80)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</section>
	);
}

/** The source-domain ranking with share bars; follows the active filters. */
function HostRanking({ t, summary }: { t: (key: string) => string; summary: SummaryResponse }) {
	const maxCount = Math.max(1, ...summary.topHosts.map((row) => row.count));
	const totalCount = summary.topHosts.reduce((sum, row) => sum + row.count, 0);
	return (
		<section className="dwsd-obs-panelCard">
			<div className="dwsd-obs-panelHead">
				<h3 className="dwsd-obs-sectionTitle">{t("obsHostRanking")}</h3>
				<span className="dwsd-obs-hint">{numberOf(summary.topHosts.length)}</span>
			</div>
			{summary.topHosts.length === 0
				? <p className="dwsd-obs-hint">{t("obsNoData")}</p>
				: (
					<ul className="dwsd-hostList">
						{summary.topHosts.map((row, index) => {
							const share = totalCount > 0 ? row.count / totalCount : 0;
							return (
								<li key={row.host} className="dwsd-hostItem">
									<div className="dwsd-hostRow">
										<span className="dwsd-hostRank">{index + 1}</span>
										<span className="dwsd-hostName" title={row.host}>{row.host}</span>
										<span className="dwsd-hostCount">{numberOf(row.count)}</span>
										<span className="dwsd-hostShare">{percentOf(share)}</span>
									</div>
									<div className="dwsd-meter dwsd-hostMeter" aria-hidden="true">
										<span className="dwsd-meterFill dwsd-meter-brand" style={{ width: `${((row.count / maxCount) * 100).toFixed(1)}%` }} />
									</div>
								</li>
							);
						})}
					</ul>
				)}
		</section>
	);
}

/** The overview view. */
export function Overview(props: OverviewProps) {
	const { t, summary } = props;
	if (props.loading && summary === null) return <div className="dwsd-obs-view"><MetricSkeleton /><TableSkeleton rows={4} /></div>;
	return (
		<div className="dwsd-obs-view">
			{props.error !== null ? <ErrorBanner t={t} message={props.error} onRetry={props.onRefresh} /> : null}
			{summary === null
				? <EmptyState t={t} title={t("obsEmpty")} hint={t("obsEmptyHint")} />
				: (
					<div className="dwsd-obs-content">
						<div className="dwsd-obs-heroGrid">
							<MetricCard
								label={t("obsMetricCount")}
								value={numberOf(summary.totals.count)}
								icon="search"
								sub={t("metricTargetsSub").replace("{count}", String(summary.byTarget.length))}
							/>
							<MetricCard
								label={t("obsMetricSuccess")}
								value={percentOf(summary.totals.successRate)}
								icon="check"
								sub={t("metricSuccessSub").replace("{ok}", String(Math.max(0, summary.totals.count - summary.totals.errorCount))).replace("{total}", String(summary.totals.count))}
							/>
							<MetricCard
								label={t("obsMetricP95")}
								value={durationOf(summary.totals.p95)}
								icon="clock"
								sub={`P50 ${durationOf(summary.totals.p50)}`}
							/>
							<MetricCard
								label={t("obsMetricSources")}
								value={numberOf(summary.totals.avgSources, 1)}
								icon="globe"
								sub={t("metricSourcesSub")}
							/>
						</div>
						<section className="dwsd-obs-panelCard">
							<div className="dwsd-obs-panelHead">
								<h3 className="dwsd-obs-sectionTitle">{t("qualityMetricsTitle")}</h3>
							</div>
							<div className="dwsd-obs-qualityGrid">
								<QualityCard label={t("obsMetricSummary")} value={percentOf(summary.totals.summaryCoverage)} ratio={summary.totals.summaryCoverage} tone="brand" />
								<QualityCard label={t("obsMetricEmptySource")} value={percentOf(summary.totals.emptySourceRate)} ratio={summary.totals.emptySourceRate} tone="warn" />
								<QualityCard label={t("obsMetricEmptyAnswer")} value={percentOf(summary.totals.emptyAnswerRate)} ratio={summary.totals.emptyAnswerRate} tone="warn" />
								<QualityCard label={t("obsMetricTruncated")} value={percentOf(summary.totals.truncatedRate)} ratio={summary.totals.truncatedRate} tone="warn" />
								<QualityCard label={t("obsMetricTimeout")} value={percentOf(summary.totals.timeoutRate)} ratio={summary.totals.timeoutRate} tone="warn" />
							</div>
						</section>
						<TrendChart t={t} buckets={summary.byBucket} />
						{summary.totals.count === 0
							? props.filtered
								? <EmptyState t={t} title={t("obsEmptyFiltered")} hint={t("obsEmptyFilteredHint")} actionLabel={t("obsClearFilters")} onAction={props.onClearFilters} />
								: <EmptyState t={t} title={t("obsEmpty")} hint={t("obsEmptyHint")} />
							: (
								<>
									<TargetRanking t={t} summary={summary} onOpenTarget={props.onOpenTarget} />
									<div className="dwsd-obs-twoCol">
										<ErrorRanking t={t} summary={summary} onOpenError={props.onOpenError} />
										<HostRanking t={t} summary={summary} />
									</div>
								</>
							)}
					</div>
				)}
		</div>
	);
}
