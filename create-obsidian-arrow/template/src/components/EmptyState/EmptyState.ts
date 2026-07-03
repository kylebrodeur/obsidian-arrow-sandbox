import "./EmptyState.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { icon } from "../icons";

export interface EmptyStateOptions {
	icon?: string;
	title: string;
	description?: string;
	action?: { label: string; onClick: () => void };
}

export function EmptyState(options: EmptyStateOptions): ArrowExpression {
	return html`
		<div class="empty-state">
			${options.icon ? html`<div class="empty-state-icon">${icon(options.icon)}</div>` : ""}
			<div class="empty-state-title">${options.title}</div>
			${
				options.description
					? html`<div class="empty-state-description">${options.description}</div>`
					: ""
			}
			${
				options.action
					? html`<button
							class="mod-cta empty-state-action"
							@click="${options.action.onClick}"
						>
							${options.action.label}
						</button>`
					: ""
			}
		</div>
	`;
}
