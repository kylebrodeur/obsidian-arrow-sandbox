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
const TOOLS = ["web_search", "read_file", "edit_file", "run_command", "list_dir"];
const SESSIONS = [
	{ name: "Meeting notes", meta: "2h ago · 24 msgs" },
	{ name: "Refactor plan", meta: "yesterday · 8 msgs" },
	{ name: "Bug triage", meta: "3d ago · 51 msgs" },
];
const MODEL_GROUPS = [
	{ label: "Anthropic", items: ["Claude Opus 4.8", "Claude Sonnet 4.6", "Claude Haiku 4.5"] },
	{ label: "Other providers", items: ["GPT-4o", "Gemini 2.5 Pro"] },
];

// A padded stage so an anchored (fixed) popover has room to open below its trigger.
const stage = (inner: ReturnType<typeof html>) =>
	html`<div style="padding: var(--size-4-6); display: flex; justify-content: center;">${inner}</div>`;

export default defineStories({
	title: "Popover / Full",
	description:
		"The Popover primitive: one contained shell + four variants (basic list, filterable, grouped, single-action), all sharing one positioning + dismiss controller. Static renders show each variant open; the interactive stories trigger it off a Button — the shapes behind a model picker, a reasoning toggle, and a sessions menu.",
	status: "live",
	componentPath: "src/components/Popover/Popover.ts",
	variants: {
		// ── Static renders (each variant shown open, in-flow) ──
		list: {
			render: () => {
				const s = reactive({ sel: "Meeting notes" });
				return Popover({
					isOpen: () => true,
					onDismiss: () => {},
					position: { mode: "inline" },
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
						},
					},
				});
			},
			notes: "Basic list — plain clickable rows with a selection highlight. No filter.",
		},
		filterable_single: {
			render: () => {
				const s = reactive({ model: "Claude Opus 4.8", q: "" });
				return Popover({
					isOpen: () => true,
					onDismiss: () => {},
					position: { mode: "inline" },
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
						},
						placeholder: "Search models…",
					},
				});
			},
			notes:
				"Filterable single-select — search + list, accent highlight on the chosen row (Model picker).",
		},
		filterable_multi: {
			render: () => {
				const s = reactive({ on: ["web_search"] as string[], q: "" });
				return Popover({
					isOpen: () => true,
					onDismiss: () => {},
					position: { mode: "inline" },
					header: "Tools",
					width: "260px",
					variant: {
						kind: "filterable",
						items: () => TOOLS,
						filter: () => s.q,
						onFilter: (q) => {
							s.q = q;
						},
						key: (t) => t,
						label: (t) => t,
						select: "multi",
						selected: (t) => s.on.includes(t),
						onSelect: (t) => {
							s.on = s.on.includes(t) ? s.on.filter((x) => x !== t) : [...s.on, t];
						},
						placeholder: "Search tools…",
					},
				});
			},
			notes: "Filterable multi-select — trailing checkmarks toggle on/off (Tools picker).",
		},
		grouped: {
			render: () => {
				const s = reactive({ model: "Claude Sonnet 4.6" });
				return Popover({
					isOpen: () => true,
					onDismiss: () => {},
					position: { mode: "inline" },
					header: "Model",
					width: "260px",
					variant: {
						kind: "grouped",
						groups: () => MODEL_GROUPS,
						key: (m) => m,
						label: (m) => m,
						selected: (m) => m === s.model,
						onSelect: (m) => {
							s.model = m;
						},
					},
				});
			},
			notes: "Grouped — rows split into labelled sections (e.g. models by provider).",
		},
		single_action: {
			render: () =>
				Popover({
					isOpen: () => true,
					onDismiss: () => {},
					position: { mode: "inline" },
					header: "Message info",
					width: "240px",
					variant: {
						kind: "action",
						body: html`<div
							style="display:flex; flex-direction:column; gap: var(--size-2-2); padding: var(--size-4-3); font-size: var(--font-ui-small); color: var(--text-muted);"
						>
							<div><span style="color:var(--text-normal)">Model</span> · Claude Opus 4.8</div>
							<div><span style="color:var(--text-normal)">Tokens</span> · 1,240 in / 380 out</div>
							<div><span style="color:var(--text-normal)">Cost</span> · $0.021</div>
						</div>`,
					},
				}),
			notes:
				"Single-action — one content block, not a list (Info popover; also toggle/confirm bodies).",
		},

		// ── Interactive (Button trigger toggles the popover open) ──
		filterable_dropdown: {
			render: () => {
				const s = reactive({ open: false, model: "Claude Opus 4.8", q: "" });
				// The trigger element is read imperatively for positioning — keep it out of
				// the reactive store (a reactive proxy would wrap the DOM node and break it).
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
				"Button opens a filterable single-select dropdown — the shape behind a model picker. Pick an item, or click-outside / Esc to close.",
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
				"Button opens a toggle + option chips in a single-action body — the shape behind a reasoning/thinking picker.",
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
				"Button opens a list menu aligned to its right edge — the shape behind a sessions menu.",
		},
	},
});
