import { LoadingState } from "../../src/components/LoadingState";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	description: "Loading indicator for async view content.",
	status: "live",
	componentPath: "src/components/LoadingState.ts",
	variants: {
		default: () => LoadingState(),
		"with message": () => LoadingState("Loading sessions…"),
	},
});
