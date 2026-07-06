import { reactive } from "@arrow-js/core";
import { FilterInput } from "../../src/components/FilterInput/FilterInput";
import { defineStories } from "../../tools/viewer/stories";

const MODELS = [
	{ id: "opus", name: "Claude Opus 4.8", provider: "Anthropic" },
	{ id: "sonnet", name: "Claude Sonnet 4.6", provider: "Anthropic" },
	{ id: "haiku", name: "Claude Haiku 4.5", provider: "Anthropic" },
	{ id: "fable", name: "Fable 5", provider: "Anthropic" },
	{ id: "gpt4o", name: "GPT-4o", provider: "OpenAI" },
	{ id: "gemini", name: "Gemini 2.5 Pro", provider: "Google" },
];

const FILES = [
	"Meeting notes.md",
	"Project plan.md",
	"Research draft.md",
	"Bug triage.md",
	"Weekly review.md",
];

export default defineStories({
	title: "Structural / FilterInput",
	description:
		"Composed primitive: a SearchField that opens an autosuggest Popover as the user types. Suggestions are filtered case-insensitively by the current query. Composes SearchField + Popover — no CSS of its own.",
	status: "live",
	componentPath: "src/components/FilterInput/FilterInput.ts",
	variants: {
		default: {
			render: () => {
				const s = reactive({ query: "", selected: "" });
				return FilterInput({
					value: () => s.query,
					onInput: (q) => {
						s.query = q;
					},
					placeholder: "Search models…",
					items: () => MODELS,
					key: (m) => m.id,
					label: (m) => m.name,
					description: (m) => m.provider,
					onSelect: (m) => {
						s.query = m.name;
						s.selected = m.name;
					},
				});
			},
			notes: "Type to see matching models with their provider as a description.",
		},
		with_files: {
			render: () => {
				const s = reactive({ query: "" });
				return FilterInput({
					value: () => s.query,
					onInput: (q) => {
						s.query = q;
					},
					placeholder: "Add context file…",
					items: () => FILES.map((f) => ({ id: f, name: f })),
					key: (f) => f.id,
					label: (f) => f.name,
					onSelect: (f) => {
						s.query = "";
					},
					suggestWidth: "280px",
				});
			},
			notes: "File picker — selecting clears the query (add-and-clear pattern).",
		},
		with_nav: {
			render: () => {
				const s = reactive({ query: "" });
				return FilterInput({
					value: () => s.query,
					onInput: (q) => {
						s.query = q;
					},
					placeholder: "Search…",
					items: () => MODELS,
					key: (m) => m.id,
					label: (m) => m.name,
					description: (m) => m.provider,
					onSelect: (m) => {
						s.query = m.name;
					},
					nav: {
						kind: "close",
						onClick: () => {
							s.query = "";
						},
					},
				});
			},
			notes: "With a leading close button — clears the query on click.",
		},
	},
});
