import type { ArrowExpression } from "@arrow-js/core";
import { component, html, reactive } from "@arrow-js/core";
import { themeState } from "../sandbox/theme";
import { previewState, setPreview } from "./referencePreview";
import { copyText } from "./StoryPage";
import type { TokenDecl } from "./token-utils";
import { classifyValue, filterTokens, groupTokens } from "./token-utils";
import { collectTokenDecls, resolveToken } from "./tokens";

const state = reactive({ query: "" });

function makeTokenPreview(decl: TokenDecl): () => ArrowExpression {
	return () => {
		const resolved = (): string => {
			void themeState.theme;
			return resolveToken(decl.name) || decl.value;
		};
		const kind = classifyValue(resolved());
		if (kind === "color") {
			return html`
				<div class="oasbox-token-preview-swatch" style="${() => `background: ${resolved()};`}"></div>
				<div class="oasbox-token-preview-value">${() => resolved()}</div>
			`;
		}
		if (kind === "length") {
			return html`
				<div class="oasbox-token-preview-bar" style="${() => `width: ${resolved()};`}"></div>
				<div class="oasbox-token-preview-value">${() => resolved()}</div>
			`;
		}
		return html`
			<div class="oasbox-token-preview-value oasbox-token-preview-value-other">${() => resolved()}</div>
		`;
	};
}

function tokenRow(decl: TokenDecl, groupLabel: string) {
	const resolved = (): string => {
		void themeState.theme;
		return resolveToken(decl.name) || decl.value;
	};
	const key = `${groupLabel}:${decl.name}`;
	return html`
		<div class="${() => `oasbox-token-row${previewState.key === key ? " is-active" : ""}`}">
			<code class="oasbox-token-name">${decl.name}</code>
			<span class="oasbox-token-value">${() => resolved()}</span>
			${() => {
				const kind = classifyValue(resolved());
				if (kind === "color") {
					return html`<span class="oasbox-swatch" style="${() => `background: ${resolved()};`}"></span>`;
				}
				if (kind === "length") {
					return html`<span class="oasbox-sizebar" style="${() => `width: ${resolved()};`}"></span>`;
				}
				return html`<span class="oasbox-swatch-none"></span>`;
			}}
			<button class="oasbox-copy" @click="${() => copyText(`var(${decl.name})`)}">Copy</button>
			<button
				class="${() => `oasbox-preview${previewState.key === key ? " is-active" : ""}`}"
				@click="${() => setPreview(key, decl.name, makeTokenPreview(decl))}"
			>Preview</button>
		</div>
	`;
}

export const TokensPage = component(() => {
	const decls = collectTokenDecls();
	return html`
		<div class="oasbox-reference">
			<div class="setting-item setting-item-heading">
				<div class="setting-item-info">
					<div class="setting-item-name">Obsidian tokens (${String(decls.length)})</div>
					<div class="setting-item-description">
						Parsed live from the loaded app.css; values resolve in the current theme. Copy gives
						you the var() reference.
					</div>
				</div>
			</div>
			${
				decls.length === 0
					? html`<div class="setting-item">
						<div class="setting-item-info">
							<div class="setting-item-name">No tokens found</div>
							<div class="setting-item-description">
								app.css doesn't appear to be loaded — run \`pnpm pull-css\`, then reload.
							</div>
						</div>
					</div>`
					: ""
			}
			<input
				class="oasbox-filter"
				type="search"
				placeholder="Filter tokens…"
				.value="${() => state.query}"
				@input="${(e: Event) => {
					state.query = (e.target as HTMLInputElement).value;
				}}"
			/>
			${() =>
				groupTokens(filterTokens(decls, state.query)).map((group) =>
					html`
						<div class="oasbox-token-group">
							<div class="vertical-tab-header-group-title">
								${group.label} (${String(group.tokens.length)})
							</div>
							${group.tokens.map((decl) => tokenRow(decl, group.label))}
						</div>
					`.key(group.label)
				)}
		</div>
	`;
});
