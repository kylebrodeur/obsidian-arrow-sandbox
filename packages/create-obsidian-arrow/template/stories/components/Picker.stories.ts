import { html, reactive } from "@arrow-js/core";
import { Button } from "../../src/components/Button/Button";
import { ListItem } from "../../src/components/ListItem/ListItem";
import { Popover } from "../../src/components/Popover/Popover";
import { Toggle } from "../../src/components/Toggle";
import { defineStories } from "../../tools/viewer/stories";

const MODELS = [
	"Claude Opus 4.8",
	"Claude Sonnet 4.6",
	"Claude Haiku 4.5",
	"Fable 5",
	"GPT-4o",
	"Gemini 2.5 Pro",
];
const SESSIONS = [
	{ name: "Meeting notes", meta: "2h ago · 24 msgs" },
	{ name: "Refactor plan", meta: "yesterday · 8 msgs" },
	{ name: "Bug triage", meta: "3d ago · 51 msgs" },
];

// A padded stage so an anchored (fixed) popover has room to open below its trigger.
const stage = (inner: ReturnType<typeof html>) =>
	html`<div style="padding: var(--size-4-6); display: flex; justify-content: center;">${inner}</div>`;

export default defineStories({
	title: "Popover / Picker",
	description:
		"A Button that opens a Popover — the reusable pattern for dropdowns, pickers, and menus. Each variant shows a different Popover body. Scaffold one with: oasbox generate popover <Name> [--variant list|filterable|grouped|action]",
	status: "live",
	componentPath: "src/components/Popover/Popover.ts",
	variants: {
		filterable_dropdown: {
			render: () => {
				const s = reactive({ open: false, model: "Claude Opus 4.8", q: "" });
				let anchorEl: HTMLElement | null = null;
				return stage(html`
					${Button({
						label: () => s.model,
						trailingIcon: "chevron-down",
						variant: "ghost",
						onClick: (e) => {
							anchorEl = (e.target as HTMLElement).closest("button");
							s.open = !s.open;
						},
					})}
					${Popover({
						isOpen: () => s.open,
						onDismiss: () => {
							s.open = false;
						},
						position: {
							mode: "anchor",
							anchor: () => anchorEl,
							placement: "bottom",
							align: "start",
						},
						header: "Model",
						width: "260px",
						variant: {
							kind: "filterable",
							items: () => MODELS,
							filter: () => s.q,
							onFilter: (q) => {
								s.q = q;
							},
							key: (m) => m,
							label: (m) => m,
							select: "single",
							selected: (m) => m === s.model,
							onSelect: (m) => {
								s.model = m;
								s.open = false;
							},
							placeholder: "Search models…",
						},
					})}
				`);
			},
			notes:
				"Filterable single-select dropdown — click the trigger to open, type to filter, pick an item or click-outside / Esc to close.",
		},
		toggle_dropdown: {
			render: () => {
				const s = reactive({ open: false, on: true, level: "Standard" });
				let anchorEl: HTMLElement | null = null;
				return stage(html`
					${Button({
						label: () => `Thinking: ${s.on ? s.level : "Off"}`,
						trailingIcon: "chevron-down",
						variant: "ghost",
						onClick: (e) => {
							anchorEl = (e.target as HTMLElement).closest("button");
							s.open = !s.open;
						},
					})}
					${Popover({
						isOpen: () => s.open,
						onDismiss: () => {
							s.open = false;
						},
						position: {
							mode: "anchor",
							anchor: () => anchorEl,
							placement: "bottom",
							align: "start",
						},
						header: "Reasoning",
						width: "240px",
						variant: {
							kind: "action",
							body: html`
								<div
									style="display:flex; align-items:center; justify-content:space-between; gap: var(--size-4-2); padding: var(--size-4-2) var(--size-4-3);"
								>
									<span>Enable thinking</span>
									${Toggle(
										() => s.on,
										() => {
											s.on = !s.on;
										}
									)}
								</div>
								${() =>
									s.on
										? html`<div class="oas-popover-list">
												${["Standard", "Advanced"].map((lvl) =>
													ListItem({
														label: lvl,
														selected: () => s.level === lvl,
														onClick: () => {
															s.level = lvl;
														},
													}).key(lvl)
												)}
											</div>`
										: ""}
							`,
						},
					})}
				`);
			},
			notes:
				"Single-action body with a toggle and option chips — the shape behind a reasoning/thinking picker.",
		},
		list_dropdown: {
			render: () => {
				const s = reactive({ open: false, sel: "Meeting notes" });
				let anchorEl: HTMLElement | null = null;
				return stage(html`
					${Button({
						icon: "folder",
						label: "Sessions",
						variant: "ghost",
						onClick: (e) => {
							anchorEl = (e.target as HTMLElement).closest("button");
							s.open = !s.open;
						},
					})}
					${Popover({
						isOpen: () => s.open,
						onDismiss: () => {
							s.open = false;
						},
						position: { mode: "anchor", anchor: () => anchorEl, placement: "bottom", align: "end" },
						header: "Sessions",
						width: "280px",
						variant: {
							kind: "list",
							items: () => SESSIONS,
							key: (x) => x.name,
							label: (x) => x.name,
							description: (x) => x.meta,
							selected: (x) => x.name === s.sel,
							onSelect: (x) => {
								s.sel = x.name;
								s.open = false;
							},
						},
					})}
				`);
			},
			notes:
				"List dropdown aligned to the right edge of its trigger — the shape behind a sessions menu.",
		},
	},
});
