import { Button } from "../../src/components/Button/Button";
import { defineStories } from "../../tools/viewer/stories";

export default defineStories({
	title: "Structural / Button",
	description:
		"Button primitive with leading/trailing icon slots. Variants: default, cta (Obsidian mod-cta), ghost (transparent toolbar look), and icon-only (Obsidian clickable-icon). The ghost + trailing caret is the picker/dropdown trigger.",
	status: "live",
	componentPath: "src/components/Button/Button.ts",
	variants: {
		default: {
			render: () => Button({ label: "Send", onClick: () => {} }),
			notes: "Standard button — Obsidian's default styling.",
		},
		cta: {
			render: () => Button({ label: "Send", variant: "cta", onClick: () => {} }),
			notes: "Primary call-to-action (Obsidian mod-cta).",
		},
		ghost: {
			render: () => Button({ label: "Cancel", variant: "ghost", onClick: () => {} }),
			notes: "Transparent, muted — toolbar / footer style.",
		},
		icon_only: {
			render: () =>
				Button({ icon: "info", variant: "icon", ariaLabel: "Message info", onClick: () => {} }),
			notes: "Icon-only via Obsidian's .clickable-icon — the info/action trigger.",
		},
		with_leading_icon: {
			render: () => Button({ icon: "search", label: "Search", onClick: () => {} }),
			notes: "Leading icon slot + label.",
		},
		dropdown_trigger: {
			render: () =>
				Button({
					label: "Claude Opus 4.8",
					trailingIcon: "chevron-down",
					variant: "ghost",
					onClick: () => {},
				}),
			notes: "Ghost + trailing caret — the picker/dropdown trigger (Model / Thinking).",
		},
	},
});
