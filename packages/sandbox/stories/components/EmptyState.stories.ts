import { EmptyState } from "../../src/components/EmptyState/EmptyState";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / EmptyState",
	description: "Reusable empty state for any view — icon, title, description, optional action.",
	status: "live",
	componentPath: "src/components/EmptyState/EmptyState.ts",
	variants: {
		default: {
			render: () => EmptyState({ title: "Nothing here yet" }),
			notes: "Title only — minimal state with no icon or description.",
		},
		with_description: {
			render: () =>
				EmptyState({
					icon: "file",
					title: "No files found",
					description: "Try a different search or create a new file.",
				}),
			notes: "Icon + title + one-line description — the standard empty state.",
		},
		with_action: {
			render: () =>
				EmptyState({
					icon: "search",
					title: "No results",
					description: "Your search returned no matches.",
					action: { label: "Clear search", onClick: () => {} },
				}),
			notes: "Full empty state with a call-to-action button.",
		},
	},
});
