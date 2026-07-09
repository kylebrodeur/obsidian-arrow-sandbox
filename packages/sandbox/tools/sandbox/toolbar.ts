import type { ArrowTemplate } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { icon } from "../../src/components/icons";
import { layoutState, MIN_WIDTH, pageState, setWidth, WIDTH_PRESETS } from "./layout";
import { themeState, toggleTheme } from "./theme";

/**
 * Sandbox toolbar: home, breadcrumb, pane-width controls, and theme toggle.
 * All sandbox-global chrome lives here so the story panes stay content-only.
 */
const onRangeInput = (event: Event): void => {
	setWidth(Number((event.target as HTMLInputElement).value));
};

export const Toolbar = (): ArrowTemplate => html`
	<div class="oasbox-toolbar">
		<a class="clickable-icon oasbox-home" href="/" aria-label="Home">${icon("home")}</a>
		${() =>
			pageState.breadcrumb
				? html`<span class="oasbox-breadcrumb">${() => pageState.breadcrumb}</span>`
				: ""}
		${() =>
			pageState.widthControl
				? html`
						<div class="oasbox-toolbar-divider"></div>
						<span class="oasbox-toolbar-label" title="Simulates the width of the Obsidian pane (leaf) this view is mounted in. Drag to test your view at different pane sizes.">Pane width</span>
						<input
							class="oasbox-width-range"
							type="range"
							min="${MIN_WIDTH}"
							max="${() => window.innerWidth}"
							.value="${() => String(layoutState.width)}"
							@input="${onRangeInput}"
							aria-label="Pane width in pixels"
							title="Drag to resize the simulated pane"
						/>
						<span class="oasbox-width-readout">${() => `${layoutState.width}px`}</span>
						<span class="oasbox-toolbar-label oasbox-preset-label" title="Jump to a common pane width">presets</span>
						${WIDTH_PRESETS.map((width) =>
							html`<button class="oasbox-preset" title="${`Set pane width to ${width}px`}" @click="${() => setWidth(width)}">${width}</button>`.key(
								width
							)
						)}
					`
				: ""}
		<div class="oasbox-toolbar-divider"></div>
		<button
			class="clickable-icon oasbox-theme-toggle"
			aria-label="Toggle light/dark theme"
			title="${() => (themeState.theme === "theme-dark" ? "Switch to light theme" : "Switch to dark theme")}"
			@click="${toggleTheme}"
		>${() => (themeState.theme === "theme-dark" ? icon("moon") : icon("sun"))}</button>
	</div>
`;
