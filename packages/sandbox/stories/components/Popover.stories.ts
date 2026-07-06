import { html, reactive } from "@arrow-js/core";
import { Popover } from "../../src/components/Popover/Popover";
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

export default defineStories({
	title: "Structural / Popover",
	description:
		"One contained shell + four variant bodies (basic list, filterable, grouped, single-action), all sharing one positioning + dismiss controller. All rendered inline here — see Popover / Picker for interactive Button-triggered usage.",
	status: "live",
	componentPath: "src/components/Popover/Popover.ts",
	variants: {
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
			notes: "Filterable single-select — search + list, accent highlight on the chosen row.",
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
			notes: "Filterable multi-select — trailing checkmarks toggle on/off.",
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
			notes: "Single-action — one content block, not a list (info, toggle, or confirm body).",
		},
	},
});
