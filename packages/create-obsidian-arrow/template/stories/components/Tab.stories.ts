import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { Tab } from "../../src/components/Tab/Tab";
import { defineStories } from "../../tools/viewer/stories";

// Wrap in a tab bar so the active underline aligns correctly with the border.
const inBar = (content: ArrowExpression): ArrowExpression =>
	html`<div class="oas-tab-bar" style="height:40px; border-bottom:1px solid var(--background-modifier-border);">
		${content}
	</div>`;

export default defineStories({
	title: "Structural / Tab",
	description:
		"A single horizontal tab button for use in a view header. Stateless — active state is provided by the caller. Lives inside an .oas-tab-bar (rendered by TabBar).",
	status: "live",
	componentPath: "src/components/Tab/Tab.ts",
	decorator: inBar,
	variants: {
		default: {
			render: () => Tab({ label: "Overview", active: () => false, onClick: () => {} }),
			notes: "Inactive tab — muted label, no underline.",
		},
		active: {
			render: () => Tab({ label: "Activity", active: () => true, onClick: () => {} }),
			notes: "Active tab — full-colour label, accent underline.",
		},
		with_icon: {
			render: () =>
				Tab({ label: "Settings", icon: "file", active: () => false, onClick: () => {} }),
			notes: "Tab with a leading icon.",
		},
	},
});
