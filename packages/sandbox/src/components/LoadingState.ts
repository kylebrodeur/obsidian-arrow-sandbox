import type { ArrowExpression } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import { icon } from "./icons";

export function LoadingState(message?: string): ArrowExpression {
	return html`
		<div class="oas-flex oas-flex-col oas-items-center oas-gap-2 oas-p-4 oas-text-muted">
			<span>${icon("loader")}</span>
			${message ? html`<span class="oas-text-sm">${message}</span>` : ""}
		</div>
	`;
}
