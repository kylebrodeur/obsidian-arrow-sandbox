import { EmptyState } from "../../src/components/EmptyState/EmptyState";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	description: "Reusable empty state for any view — icon, title, description, optional action.",
	status: "live",
	componentPath: "src/components/EmptyState/EmptyState.ts",
	variants: {
		default: () => EmptyState({ title: "Nothing here yet" }),
		"with description": () => {
			return EmptyState({
				icon: "file",
				title: "No files found",
				description: "Try a different search or create a new file.",
			});
		},
		"with action": () => {
			return EmptyState({
				icon: "search",
				title: "No results",
				description: "Your search returned no matches.",
				action: { label: "Clear search", onClick: () => {} },
			});
		},
	},
});
