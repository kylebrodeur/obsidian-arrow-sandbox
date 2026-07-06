import "./TabbedView.css";
import { html } from "@arrow-js/core";
import type { ArrowExpression } from "@arrow-js/core";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { ItemRow } from "../../components/ItemRow";
import { TabBar } from "../../components/TabBar/TabBar";
import { state } from "./state";

/**
 * TabbedView — a reference for a multi-tab Obsidian plugin view.
 *
 * Tab structure:
 *   TabBar in oas-shell-view-header — fills the header slot, underline active indicator
 *   Per-tab body — always-mounted divs toggled with .is-hidden (preserves scroll
 *   position and component state across tab switches, the same pattern as Popover)
 *
 * Copy this view, replace TABS and the per-tab body content with your own.
 */

interface TabbedViewTab {
	id: string;
	label: string;
	icon?: string;
}

const TABS: TabbedViewTab[] = [
	{ id: "overview", label: "Overview", icon: "file" },
	{ id: "activity", label: "Activity" },
	{ id: "settings", label: "Settings" },
];

export function TabbedView(): ArrowExpression {
	return html`
		<div class="oas-shell-view">

			<div class="oas-shell-view-header">
				${TabBar({
					tabs: TABS,
					key: (t) => t.id,
					label: (t) => t.label,
					icon: (t) => t.icon,
					active: (t) => t.id === state.activeTab,
					onSelect: (t) => {
						state.activeTab = t.id;
					},
				})}
			</div>

			<div class="oas-shell-view-body">
				${
					/* Always-mounted per-tab panels — toggled with is-hidden so scroll
				     position and any live component state survives tab switches. */ ""
				}
				<div class="${() => (state.activeTab === "overview" ? "oas-tab-panel" : "oas-tab-panel is-hidden")}">
					<div class="oas-px-3 oas-py-2">
						${ItemRow({ name: "Project", description: "A sample overview row." })}
						${ItemRow({ name: "Status", description: "Active" })}
						${ItemRow({ name: "Last updated", description: "Just now" })}
					</div>
				</div>

				<div class="${() => (state.activeTab === "activity" ? "oas-tab-panel" : "oas-tab-panel is-hidden")}">
					<div class="oas-px-3 oas-py-2">
						${EmptyState({
							icon: "loader",
							title: "No activity yet",
							description: "Actions and events will appear here.",
						})}
					</div>
				</div>

				<div class="${() => (state.activeTab === "settings" ? "oas-tab-panel" : "oas-tab-panel is-hidden")}">
					<div class="oas-px-3 oas-py-2">
						${ItemRow({ name: "Theme", description: "Follow Obsidian" })}
						${ItemRow({ name: "Language", description: "English" })}
					</div>
				</div>
			</div>

		</div>
	`;
}
