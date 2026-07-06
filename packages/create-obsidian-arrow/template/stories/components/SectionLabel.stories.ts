import { SectionLabel } from "../../src/components/SectionLabel/SectionLabel";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / SectionLabel",
	description:
		"Uppercase caption that labels a group of rows in a sectioned list or grouped popover. A standalone primitive.",
	status: "live",
	componentPath: "src/components/SectionLabel/SectionLabel.ts",
	variants: {
		default: {
			render: () => SectionLabel("Anthropic"),
			notes: "A group heading — e.g. models grouped by provider.",
		},
	},
});
