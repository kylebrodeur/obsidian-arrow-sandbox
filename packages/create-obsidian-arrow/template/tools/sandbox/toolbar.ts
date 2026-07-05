import { html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";
import { MIN_WIDTH, WIDTH_PRESETS, layoutState, pageState, setWidth } from "./layout";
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
		<a class="clickable-icon oasbox-home" href="/" aria-label="Home">⌂</a>
		${() =>
			pageState.breadcrumb
				? html`<span class="oasbox-breadcrumb">${() => pageState.breadcrumb}</span>`
				: ""}
		${() =>
			pageState.widthControl
				? html`
						<div class="oasbox-toolbar-divider"></div>
						<span class="oasbox-toolbar-label">Pane width</span>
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
					`
				: ""}
		<div class="oasbox-toolbar-divider"></div>
		<button
			class="clickable-icon oasbox-theme-toggle"
			aria-label="Toggle theme"
			@click="${toggleTheme}"
		>${() => (themeState.theme === "theme-dark" ? "☾" : "☀")}</button>
	</div>
`;
