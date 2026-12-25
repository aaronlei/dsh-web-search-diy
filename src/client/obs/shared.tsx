/**
 * 观测页共用的小组件：状态胶囊、错误横幅、指标卡、骨架屏与空状态。
 *
 * @module dsh-web-search-diy/client/obs/shared
 */
import type { ReactNode } from "react";
import { Icon, type IconName } from "../icons.tsx";

/** One status cell: a dot plus text inside a soft pill, so color is never the only signal. */
export function StatusCell({ t, ok }: { t: (key: string) => string; ok: boolean }) {
	return (
		<span className={ok ? "dwsd-obs-status dwsd-pillOk" : "dwsd-obs-status dwsd-obs-statusFail dwsd-pillBad"}>
			<span className={ok ? "dwsd-obs-dot dwsd-obs-dotOk" : "dwsd-obs-dot dwsd-obs-dotFail"} aria-hidden="true" />
			{t(ok ? "obsStatusOk" : "obsStatusFail")}
		</span>
	);
}

/** An endpoint failure banner that keeps already-loaded data on screen. */
export function ErrorBanner({ t, message, onRetry }: { t: (key: string) => string; message: string; onRetry: () => void }) {
	return (
		<div className="dwsd-obs-banner" role="alert">
			<span className="dwsd-obs-bannerText">{t("obsError")}: {message}</span>
			<button type="button" className="dwsd-obs-btn" onClick={onRetry}>{t("obsRetry")}</button>
		</div>
	);
}

/** A skeleton for the metric cards; no full-page spinner. */
export function MetricSkeleton() {
	return (
		<div className="dwsd-obs-cards" aria-hidden="true">
			{Array.from({ length: 4 }, (_unused, index) => (
				<div className="dwsd-obs-card" key={index}>
					<span className="dwsd-obs-skeleton dwsd-obs-skeletonLabel" />
					<span className="dwsd-obs-skeleton dwsd-obs-skeletonValue" />
				</div>
			))}
		</div>
	);
}

/** One table skeleton row set. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
	return (
		<div className="dwsd-obs-skeletonRows" aria-hidden="true">
			{Array.from({ length: rows }, (_unused, index) => <span className="dwsd-obs-skeleton dwsd-obs-skeletonRow" key={index} />)}
		</div>
	);
}

/** Shared empty state with an optional action. */
export function EmptyState({ t, title, hint, actionLabel, onAction, icon = "search" }: {
	t: (key: string) => string;
	title: string;
	hint: string;
	actionLabel?: string;
	onAction?: () => void;
	icon?: IconName;
}) {
	return (
		<div className="dwsd-obs-empty">
			<span className="dwsd-obs-emptyIcon" aria-hidden="true"><Icon name={icon} size={24} /></span>
			<p className="dwsd-obs-emptyTitle">{title}</p>
			<p className="dwsd-obs-hint">{hint}</p>
			{actionLabel !== void 0 && onAction !== void 0
				? <button type="button" className="dwsd-obs-btn" onClick={onAction}>{actionLabel}</button>
				: null}
		</div>
	);
}

/** A primary KPI card: icon + label on top, large tabular number, optional sub-line. */
export function MetricCard({ label, value, icon, sub }: {
	readonly label: string;
	readonly value: string;
	readonly icon?: IconName;
	readonly sub?: string;
}) {
	return (
		<div className="dwsd-obs-card dwsd-obs-cardHero">
			<div className="dwsd-obs-cardTop">
				<span className="dwsd-obs-cardLabel">{label}</span>
				{icon !== void 0 ? <span className="dwsd-obs-cardIcon" aria-hidden="true"><Icon name={icon} size={15} /></span> : null}
			</div>
			<span className="dwsd-obs-cardValue">{value}</span>
			{sub !== void 0 ? <span className="dwsd-obs-cardSub">{sub}</span> : null}
		</div>
	);
}

/** A compact quality metric card with a small proportion meter underneath. */
export function QualityCard({ label, value, ratio, tone }: {
	readonly label: string;
	readonly value: string;
	readonly ratio: number | null;
	readonly tone: "brand" | "ok" | "warn";
}) {
	const width = ratio === null || !Number.isFinite(ratio) ? 0 : Math.max(0, Math.min(1, ratio)) * 100;
	return (
		<div className="dwsd-obs-card dwsd-obs-cardQuality">
			<span className="dwsd-obs-cardLabel">{label}</span>
			<span className="dwsd-obs-qualityValue">{value}</span>
			<span className="dwsd-meter" aria-hidden="true">
				<span className={`dwsd-meterFill dwsd-meter-${tone}`} style={{ width: `${width.toFixed(1)}%` }} />
			</span>
		</div>
	);
}

/** Section card shell with header and optional header-side content. */
export function PanelCard({ title, extra, children, className }: {
	readonly title: string;
	readonly extra?: ReactNode;
	readonly children: ReactNode;
	readonly className?: string;
}) {
	return (
		<section className={["dwsd-obs-panelCard", className ?? ""].filter(Boolean).join(" ")}>
			<div className="dwsd-obs-panelHead">
				<h3 className="dwsd-obs-sectionTitle">{title}</h3>
				{extra}
			</div>
			{children}
		</section>
	);
}
