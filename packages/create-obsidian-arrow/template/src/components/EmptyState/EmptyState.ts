import "./EmptyState.css";
import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { icon } from "../icons";

export interface EmptyStateOptions {
	icon?: string;
	title: string;
	description?: string;
	action?: { label: string; onClick: () => void };
}

export function EmptyState(options: EmptyStateOptions): ArrowExpression {
	return html`
		<div class="oas-empty-state">
			${options.icon ? html`<div class="oas-empty-icon">${icon(options.icon)}</div>` : ""}
			<div class="oas-empty-title">${options.title}</div>
			${options.description ? html`<div class="oas-empty-desc">${options.description}</div>` : ""}
			${
				options.action
					? html`<button
							class="mod-cta oas-empty-action"
							@click="${options.action.onClick}"
						>
							${options.action.label}
						</button>`
					: ""
			}
		</div>
	`;
}
