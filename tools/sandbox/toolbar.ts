import { html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";
import { MIN_WIDTH, WIDTH_PRESETS, layoutState, setWidth } from "./layout";
import { themeState, toggleTheme } from "./theme";

/**
 * Sandbox toolbar: home, panel-width controls, and theme toggle.
 * Home and theme toggle are global sandbox chrome — they live here, not inside
 * the story frame, so the frame's view-header can simulate a real Obsidian leaf.
 */
const onRangeInput = (event: Event): void => {
	setWidth(Number((event.target as HTMLInputElement).value));
};

export const Toolbar = (): ArrowTemplate => html`
	<div class="oasbox-toolbar">
		<a class="clickable-icon oasbox-home" href="/" aria-label="Home">⌂</a>
		<span class="oasbox-toolbar-label">Panel width</span>
		<input
			class="oasbox-width-range"
			type="range"
			min="${MIN_WIDTH}"
			max="${() => window.innerWidth}"
			.value="${() => String(layoutState.width)}"
			@input="${onRangeInput}"
		/>
		<span class="oasbox-width-readout">${() => `${layoutState.width}px`}</span>
		${WIDTH_PRESETS.map((width) =>
			html`<button class="oasbox-preset" @click="${() => setWidth(width)}">${width}</button>`.key(
				width
			)
		)}
		<button
			class="clickable-icon oasbox-theme-toggle"
			aria-label="Toggle theme"
			@click="${toggleTheme}"
		>${() => (themeState.theme === "theme-dark" ? "☾" : "☀")}</button>
	</div>
`;
