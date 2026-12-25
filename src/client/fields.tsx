/**
 * Field controls: text, combo, enumerated choice, switch, one-shot picker and
 * the write-only credential input with a reveal toggle. Presentational only —
 * state lives in the page, except transient UI affordances (dropdown/reveal).
 */

import * as react from "react";
import type {
	ChoiceFieldProps,
	ComboFieldProps,
	SecretFieldProps,
	SelectFieldProps,
	SwitchFieldProps,
	ValueFieldProps
} from "./types.ts";
import { Icon } from "./icons.tsx";

/** One settings field: label, control, hint. */
export function ValueField(props: ValueFieldProps) {
	return (
		<div className="dwsd-field">
			<div className="dwsd-head">
				<label className="dwsd-label" htmlFor={props.id}>{props.label}</label>
			</div>
			<input
				id={props.id}
				className={props.invalid ? "dwsd-input dwsd-inputInvalid" : "dwsd-input"}
				type="text"
				{...(props.numeric === true ? { inputMode: "numeric" } : {})}
				{...(props.invalid ? { "aria-invalid": true } : {})}
				value={props.text}
				placeholder={props.placeholder ?? ""}
				spellCheck={false}
				autoComplete="off"
				disabled={props.disabled}
				onChange={(event) => {
					props.onEdit(event.target.value);
				}}
			/>
			<p className={props.invalid ? "dwsd-invalid" : "dwsd-hint"}>{props.invalid ? props.invalidLabel : props.hint}</p>
		</div>
	);
}

/** A write-only credential control with an eye button to check what was typed. */
export function SecretField(props: SecretFieldProps & { toggleLabel?: string }) {
	const [visible, setVisible] = react.useState(false);
	return (
		<div className="dwsd-field">
			<div className="dwsd-head">
				<label className="dwsd-label" htmlFor={props.id}>{props.label}</label>
				<span className="dwsd-badges">
					<span className={props.configured ? "dwsd-badge dwsd-badgeOk" : "dwsd-badgeMuted"}>{props.stateLabel}</span>
				</span>
			</div>
			<div className="dwsd-secretWrap">
				<input
					id={props.id}
					className="dwsd-input dwsd-secretInput"
					type={visible ? "text" : "password"}
					autoComplete="off"
					placeholder={props.configured ? "••••••••••••" : undefined}
					value={props.text}
					disabled={props.disabled}
					onChange={(event) => {
						props.onEdit(event.target.value);
					}}
				/>
				<button
					type="button"
					className="dwsd-secretToggle"
					aria-label={props.toggleLabel ?? props.label}
					title={props.toggleLabel ?? props.label}
					onClick={() => { setVisible(!visible); }}
				>
					<Icon name={visible ? "eyeOff" : "eye"} size={15} />
				</button>
			</div>
			<p className="dwsd-hint">{props.hint}</p>
		</div>
	);
}

/**
 * A text field with an explicit dropdown: the button always lists every candidate
 * (datalist filters by the current text, which makes a prefilled field look like it
 * has one option), while the input still accepts free text.
 */
export function ComboField(props: ComboFieldProps) {
	const [open, setOpen] = react.useState(false);
	return (
		<div className="dwsd-field">
			<div className="dwsd-head">
				<label className="dwsd-label" htmlFor={props.id}>{props.label}</label>
			</div>
			<div className="dwsd-combo">
				<input
					id={props.id}
					className={props.invalid === true ? "dwsd-input dwsd-inputInvalid" : "dwsd-input"}
					type="text"
					{...(props.invalid === true ? { "aria-invalid": true } : {})}
					value={props.text}
					placeholder={props.placeholder ?? ""}
					spellCheck={false}
					autoComplete="off"
					onChange={(event) => {
						const next = event.target.value;
						props.onEdit(next);
						/** 清空时展开候选，正常输入时收起，避免遮挡。 */
						setOpen(next === "");
					}}
					onKeyDown={(event) => {
						if (event.key === "Escape") {
							setOpen(false);
							return;
						}
						if (event.key === "ArrowDown" && open === false && props.options.length > 0) {
							setOpen(true);
							return;
						}
						if (event.key !== "ArrowDown") setOpen(false);
					}}
					onBlur={() => {
						setOpen(false);
					}}
				/>
				<button
					type="button"
					className="dwsd-comboToggle"
					onMouseDown={(event) => {
						event.preventDefault();
					}}
					aria-label={props.label}
					aria-expanded={open}
					onClick={() => {
						setOpen(!open);
					}}
				>
					<Icon name="chevronDown" size={14} />
				</button>
				{open ? (
					<ul className="dwsd-comboList">
						{props.options.map((option) => (
							<li key={option}>
								<button
									type="button"
									onMouseDown={(event) => {
										event.preventDefault();
									}}
									onClick={() => {
										props.onEdit(option);
										setOpen(false);
									}}
								>
									{option}
								</button>
							</li>
						))}
					</ul>
				) : null}
			</div>
			<p className={props.invalid === true ? "dwsd-invalid" : "dwsd-hint"}>{props.invalid === true ? props.invalidLabel : props.hint}</p>
		</div>
	);
}

/** An enumerated-choice control rendered as compact selectable pills. */
export function ChoiceField(props: ChoiceFieldProps) {
	return (
		<div className="dwsd-field">
			<div className="dwsd-head">
				<span className="dwsd-label">{props.label}</span>
			</div>
			<div className="dwsd-pillGroup" role="radiogroup" aria-label={props.label}>
				{props.options.map((option) => {
					const selected = props.value === option.value;
					const disabled = props.disabled === true || option.disabled === true;
					return (
						<label
							key={option.value}
							className={[
								"dwsd-pill",
								selected ? "dwsd-pillOn" : "",
								disabled ? "dwsd-pillDisabled" : ""
							].filter(Boolean).join(" ")}
						>
							<input
								className="dwsd-pillInput"
								id={`${props.id}-${option.value === "" ? "empty" : option.value}`}
								type="radio"
								name={props.id}
								value={option.value}
								checked={selected}
								disabled={disabled}
								onChange={() => {
									props.onEdit(option.value);
								}}
							/>
							<span>{option.label}</span>
						</label>
					);
				})}
			</div>
			<p className="dwsd-hint">{props.hint}</p>
		</div>
	);
}

/** A one-shot action picker: the selection applies and resets to the placeholder. */
export function SelectField(props: SelectFieldProps) {
	return (
		<div className="dwsd-field">
			<div className="dwsd-head">
				<label className="dwsd-label" htmlFor={props.id}>{props.label}</label>
			</div>
			<select
				id={props.id}
				className="dwsd-input"
				value={props.value}
				onChange={(event) => {
					props.onChange(event.target.value);
				}}
			>
				<option value="" disabled>{props.placeholder}</option>
				{props.options.map((option) => (
					<option key={option.value} value={option.value}>{option.label}</option>
				))}
			</select>
			<p className="dwsd-hint">{props.hint}</p>
		</div>
	);
}

/** A boolean control shaped like a clean card row with a toggle switch. */
export function SwitchField(props: SwitchFieldProps) {
	return (
		<div className="dwsd-field">
			<div className="dwsd-switchRow">
				<span className="dwsd-label">{props.label}</span>
				<button
					type="button"
					role="switch"
					aria-checked={props.checked}
					className={props.checked ? "dwsd-switch dwsd-switchOn" : "dwsd-switch"}
					disabled={props.disabled}
					onClick={() => {
						props.onEdit(!props.checked);
					}}
				>
					<span className="dwsd-thumb" />
				</button>
			</div>
			<p className="dwsd-hint">{props.hint}</p>
		</div>
	);
}
