import { LoadingState } from "../../src/components/LoadingState";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / LoadingState",
	description: "Loading indicator for async view content.",
	status: "live",
	componentPath: "src/components/LoadingState.ts",
	variants: {
		default: {
			render: () => LoadingState(),
			notes: "Spinner with no message — use when the context is obvious.",
		},
		with_message: {
			render: () => LoadingState("Loading sessions…"),
			notes: "Spinner with a short explanatory message.",
		},
	},
});
