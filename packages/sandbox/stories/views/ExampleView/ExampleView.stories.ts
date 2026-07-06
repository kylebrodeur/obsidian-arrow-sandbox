import { ExampleView } from "../../../src/views/ExampleView/ExampleView";
import { defineStories } from "../../../tools/viewer/stories";

export default defineStories({
	title: "Example / ExampleView",
	description:
		"Reference shell for a new view. Duplicate this folder, rename ExampleView → YourView, and replace the stub content. The oas-shell-* classes handle all layout.",
	status: "live",
	kind: "view",
	componentPath: "src/views/ExampleView/ExampleView.ts",
	variants: {
		with_items: {
			render: () => ExampleView(),
			notes: "The view populated with its default list of stub items.",
		},
		empty: {
			render: () => ExampleView([]),
			notes: "The view with no items, showing the EmptyState placeholder.",
		},
	},
});
