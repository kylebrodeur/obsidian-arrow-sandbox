import type { ArrowExpression } from "@arrow-js/core";
import { html, reactive } from "@arrow-js/core";
import { icon } from "../../src/components/icons";

/**
 * Curated catalog of the Obsidian pattern classes worth leveraging, each with
 * a live preview rendered against the real app.css. Curated on purpose:
 * extracting selectors from app.css yields thousands of internal one-offs.
 * When the utility-class layer lands (spec 2), its classes get documented here.
 */

export interface ClassEntry {
	className: string;
	whenToUse: string;
	preview: () => ArrowExpression;
}

export interface ClassGroup {
	label: string;
	/** Link to the relevant Obsidian docs / CSS-variables reference page. */
	docs?: string;
	entries: ClassEntry[];
}

const toggleState = reactive({ on: true });

export const classGroups: ClassGroup[] = [
	{
		label: "Settings",
		docs: "https://docs.obsidian.md/Plugins/User+interface/Settings",
		entries: [
			{
				className: ".setting-item",
				whenToUse: "Any labeled row with a control (with .setting-item-info / -control).",
				preview: () => html`
					<div class="setting-item">
						<div class="setting-item-info">
							<div class="setting-item-name">Setting name</div>
							<div class="setting-item-description">One-line description.</div>
						</div>
						<div class="setting-item-control"><button class="mod-cta">Action</button></div>
					</div>
				`,
			},
			{
				className: ".setting-item-heading",
				whenToUse: "Section header row inside a settings-style list.",
				preview: () => html`
					<div class="setting-item setting-item-heading">
						<div class="setting-item-info">
							<div class="setting-item-name">Section heading</div>
						</div>
					</div>
				`,
			},
			{
				className: ".setting-item (nested .mod-toggle)",
				whenToUse:
					"Settings row with a toggle control — wrap the checkbox-container in .setting-item-control.",
				preview: () => html`
					<div class="setting-item">
						<div class="setting-item-info">
							<div class="setting-item-name">Enable feature</div>
							<div class="setting-item-description">Turns the feature on or off.</div>
						</div>
						<div class="setting-item-control">
							<div
								class="${() => (toggleState.on ? "checkbox-container is-enabled" : "checkbox-container")}"
								@click="${() => {
									toggleState.on = !toggleState.on;
								}}"
							>
								<input type="checkbox" tabindex="0" .checked="${() => toggleState.on}" />
							</div>
						</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Buttons & clickable icons",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Button",
		entries: [
			{
				className: "button.mod-cta",
				whenToUse: "Primary call-to-action button.",
				preview: () => html`<button class="mod-cta">Primary action</button>`,
			},
			{
				className: "button.mod-warning",
				whenToUse: "Secondary/warning button variant.",
				preview: () => html`<button class="mod-warning">Warning action</button>`,
			},
			{
				className: "button.mod-destructive",
				whenToUse: "Destructive / danger button.",
				preview: () => html`<button class="mod-destructive">Delete</button>`,
			},
			{
				className: ".clickable-icon",
				whenToUse:
					"Icon button — escapes Obsidian's global button background rule. Use aria-label for accessibility.",
				preview: () => html`
					<div style="display:flex;gap:4px;">
						<button class="clickable-icon" aria-label="Close">${icon("x")}</button>
						<button class="clickable-icon is-active" aria-label="Star">${icon("star")}</button>
					</div>
				`,
			},
		],
	},
	{
		label: "Inputs & toggles",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Text+input",
		entries: [
			{
				className: ".checkbox-container (.is-enabled)",
				whenToUse:
					"Obsidian's pill toggle; add .is-enabled to show the on state. Click handler must toggle that class.",
				preview: () => html`
					<div
						class="${() => (toggleState.on ? "checkbox-container is-enabled" : "checkbox-container")}"
						@click="${() => {
							toggleState.on = !toggleState.on;
						}}"
					>
						<input type="checkbox" tabindex="0" .checked="${() => toggleState.on}" />
					</div>
				`,
			},
			{
				className: "input[type=text] (plain)",
				whenToUse:
					"Standard Obsidian-themed text input — no extra class needed; app.css styles all inputs.",
				preview: () => html`<input type="text" placeholder="Type something…" />`,
			},
			{
				className: "select (dropdown)",
				whenToUse:
					"Styled select element — app.css themes it automatically, no extra class required.",
				preview: () => html`
					<select>
						<option>Option A</option>
						<option>Option B</option>
						<option>Option C</option>
					</select>
				`,
			},
			{
				className: "input[type=range] (slider)",
				whenToUse: "Range slider — app.css styles the track and thumb automatically.",
				preview: () =>
					html`<input type="range" min="0" max="100" value="40" style="width:140px;" />`,
			},
		],
	},
	{
		label: "Navigation & tabs",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Tabs",
		entries: [
			{
				className: ".vertical-tab-nav-item (.is-active)",
				whenToUse: "Settings-style vertical tab rows (as used by this sidebar).",
				preview: () => html`
					<div class="vertical-tab-nav-item is-active">Active tab</div>
					<div class="vertical-tab-nav-item">Inactive tab</div>
				`,
			},
			{
				className: ".vertical-tab-header-group-title",
				whenToUse:
					"Section heading inside a vertical-tab sidebar (e.g. 'Core plugins', 'Community').",
				preview: () => html`
					<div class="vertical-tab-header-group-title">Group heading</div>
					<div class="vertical-tab-nav-item">Item under heading</div>
				`,
			},
			{
				className: ".workspace-tab-header (.is-active)",
				whenToUse:
					"Horizontal file tab header at the top of a leaf — pair with .workspace-tab-header-inner.",
				preview: () => html`
					<div style="display:flex;gap:2px;">
						<div class="workspace-tab-header is-active">
							<div class="workspace-tab-header-inner">
								<div class="workspace-tab-header-inner-title">Note.md</div>
							</div>
						</div>
						<div class="workspace-tab-header">
							<div class="workspace-tab-header-inner">
								<div class="workspace-tab-header-inner-title">Other.md</div>
							</div>
						</div>
					</div>
				`,
			},
			{
				className: ".nav-header",
				whenToUse: "Top bar of a sidebar/file-explorer pane, containing action buttons.",
				preview: () => html`
					<div class="nav-header">
						<div class="nav-buttons-container">
							<button class="clickable-icon" aria-label="New note">${icon("plus")}</button>
							<button class="clickable-icon" aria-label="Sort">${icon("sort-asc")}</button>
						</div>
					</div>
				`,
			},
			{
				className: ".nav-action-button (.is-active)",
				whenToUse:
					"Icon button inside .nav-header — use .is-active to show the pressed/selected state.",
				preview: () => html`
					<div style="display:flex;gap:4px;">
						<button class="nav-action-button clickable-icon is-active" aria-label="Files">${icon("folder")}</button>
						<button class="nav-action-button clickable-icon" aria-label="Search">${icon("search")}</button>
					</div>
				`,
			},
		],
	},
	{
		label: "Modal & prompt",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Modal",
		entries: [
			{
				className: ".modal",
				whenToUse:
					"Dialog card (.modal-title + .modal-content). Preview is contained by a transformed wrapper.",
				preview: () => html`
					<div class="modal oasbox-modal-preview">
						<div class="modal-title">Modal title</div>
						<div class="modal-content">Modal content goes here.</div>
					</div>
				`,
			},
			{
				className: ".modal-button-container",
				whenToUse: "Footer row inside .modal-content holding action buttons.",
				preview: () => html`
					<div class="modal oasbox-modal-preview">
						<div class="modal-title">Confirm action</div>
						<div class="modal-content">
							<p>Are you sure?</p>
							<div class="modal-button-container">
								<button class="mod-cta">Confirm</button>
								<button>Cancel</button>
							</div>
						</div>
					</div>
				`,
			},
			{
				className: ".prompt-input",
				whenToUse: "Fuzzy-finder style text input inside prompts.",
				preview: () =>
					html`<input class="prompt-input" type="text" placeholder="Type to filter…" />`,
			},
			{
				className: ".prompt-results / .suggestion-item (.is-selected)",
				whenToUse:
					"Prompt results list — .prompt-results wraps the list; .suggestion-item rows; .is-selected on the focused row.",
				preview: () => html`
					<div class="prompt-results">
						<div class="suggestion-item is-selected">First result</div>
						<div class="suggestion-item">Second result</div>
						<div class="suggestion-item">Third result</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Menus",
		docs: "https://docs.obsidian.md/Plugins/User+interface/Context+menus",
		entries: [
			{
				className: ".menu",
				whenToUse:
					"Context-menu container. Obsidian renders these programmatically; replicate the DOM for custom dropdowns.",
				preview: () => html`
					<div class="menu" style="position:relative;width:180px;">
						<div class="menu-item">
							<span class="menu-item-icon">${icon("edit")}</span>
							<span class="menu-item-title">Edit</span>
						</div>
						<div class="menu-item">
							<span class="menu-item-icon">${icon("copy")}</span>
							<span class="menu-item-title">Copy</span>
						</div>
						<div class="menu-separator"></div>
						<div class="menu-item mod-warning">
							<span class="menu-item-icon">${icon("trash")}</span>
							<span class="menu-item-title">Delete</span>
						</div>
					</div>
				`,
			},
			{
				className: ".menu-item (.is-label / .mod-warning)",
				whenToUse:
					"Individual menu row. .is-label makes it a non-interactive section header; .mod-warning gives destructive styling.",
				preview: () => html`
					<div class="menu" style="position:relative;width:180px;">
						<div class="menu-item is-label">Section</div>
						<div class="menu-item">Normal item</div>
						<div class="menu-item mod-warning">Danger item</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Callout",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Editor/Callout",
		entries: [
			{
				className: '.callout[data-callout="info"]',
				whenToUse:
					'Info callout block. Swap data-callout for "warning", "danger", "tip", "success", "note" etc.',
				preview: () => html`
					<div class="callout" data-callout="info">
						<div class="callout-title"><div class="callout-title-inner">Info</div></div>
						<div class="callout-content"><p>Callout body text.</p></div>
					</div>
				`,
			},
			{
				className: '.callout[data-callout="warning"]',
				whenToUse:
					"Warning callout — same structure, different data-callout triggers Obsidian's color + icon.",
				preview: () => html`
					<div class="callout" data-callout="warning">
						<div class="callout-title"><div class="callout-title-inner">Warning</div></div>
						<div class="callout-content"><p>Something to be aware of.</p></div>
					</div>
				`,
			},
			{
				className: '.callout[data-callout="tip"]',
				whenToUse: "Tip / success callout — use for positive guidance or success states.",
				preview: () => html`
					<div class="callout" data-callout="tip">
						<div class="callout-title"><div class="callout-title-inner">Tip</div></div>
						<div class="callout-content"><p>Helpful hint goes here.</p></div>
					</div>
				`,
			},
			{
				className: '.callout[data-callout="danger"]',
				whenToUse: "Danger / error callout for destructive or error states.",
				preview: () => html`
					<div class="callout" data-callout="danger">
						<div class="callout-title"><div class="callout-title-inner">Danger</div></div>
						<div class="callout-content"><p>Irreversible action ahead.</p></div>
					</div>
				`,
			},
		],
	},
	{
		label: "File tree & lists",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Plugins/File+explorer",
		entries: [
			{
				className: ".nav-file-title (.is-active)",
				whenToUse: "File row in a nav/file-tree pane. Use .is-active for the currently open file.",
				preview: () => html`
					<div class="nav-files-container">
						<div class="nav-file">
							<div class="nav-file-title is-active">active-note.md</div>
						</div>
						<div class="nav-file">
							<div class="nav-file-title">another-note.md</div>
						</div>
					</div>
				`,
			},
			{
				className: ".nav-folder-title",
				whenToUse: "Folder row — collapsible; pair with .nav-folder-collapse-indicator.",
				preview: () => html`
					<div class="nav-folder">
						<div class="nav-folder-title">
							<div class="nav-folder-collapse-indicator collapse-icon"></div>
							My Folder
						</div>
					</div>
				`,
			},
			{
				className: ".tree-item / .tree-item-self (.is-clickable, .is-selected)",
				whenToUse:
					"Generic collapsible tree row — used by Outline, Backlinks, Tags panes. .tree-item wraps; .tree-item-self is the clickable row.",
				preview: () => html`
					<div class="tree-item">
						<div class="tree-item-self is-clickable">
							<div class="tree-item-icon collapse-icon"></div>
							<div class="tree-item-inner">Section heading</div>
						</div>
						<div class="tree-item-children">
							<div class="tree-item">
								<div class="tree-item-self is-clickable is-selected">
									<div class="tree-item-inner">Child item</div>
								</div>
							</div>
						</div>
					</div>
				`,
			},
			{
				className: ".search-result-file-title / .search-result-file-match",
				whenToUse: "Search results pane structure — file title row + individual match rows.",
				preview: () => html`
					<div class="search-result-container">
						<div class="search-result-file-title">my-note.md</div>
						<div class="search-result-file-matches">
							<div class="search-result-file-match">…matched text here…</div>
							<div class="search-result-file-match">…another match…</div>
						</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Tags & badges",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Editor/Tag",
		entries: [
			{
				className: ".tag",
				whenToUse: "Inline tag pill — styled like Obsidian's note tags.",
				preview: () => html`<span class="tag">#plugin</span> <span class="tag">#arrow-js</span>`,
			},
			{
				className: ".badge",
				whenToUse: "Numeric counter badge (e.g. unread count on a nav item).",
				preview: () => html`
					<div style="display:flex;align-items:center;gap:8px;">
						<span>Notifications</span><span class="badge">3</span>
					</div>
				`,
			},
		],
	},
	{
		label: "Tooltips",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Popover",
		entries: [
			{
				className: ".tooltip",
				whenToUse:
					"Tooltip bubble — Obsidian creates these via aria-label; replicate the DOM for custom tooltips.",
				preview: () => html`
					<div style="position:relative;display:inline-block;padding-bottom:28px;">
						<button class="clickable-icon" aria-label="Example">${icon("star")}</button>
						<div class="tooltip" style="position:absolute;top:28px;left:0;">Tooltip text</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Suggestion list",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Components/Popover",
		entries: [
			{
				className: ".suggestion-item (.is-selected)",
				whenToUse:
					"Fuzzy-finder / autocomplete row. .suggestion-container wraps the list; .is-selected highlights the focused item.",
				preview: () => html`
					<div class="suggestion-container">
						<div class="suggestion">
							<div class="suggestion-item is-selected">selected-file.md</div>
							<div class="suggestion-item">another-file.md</div>
							<div class="suggestion-item">third-file.md</div>
						</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Status bar",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Window/Status+bar",
		entries: [
			{
				className: ".status-bar",
				whenToUse:
					"The bottom status bar. Plugin items are added via app.statusBar.addItem() — replicate the DOM when building custom status UI.",
				preview: () => html`
					<div class="status-bar" style="position:relative;">
						<div class="status-bar-item">100 words</div>
						<div class="status-bar-item">Ln 4, Col 12</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Status modifiers",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Foundations/Colors",
		entries: [
			{
				className: ".mod-muted (text)",
				whenToUse: "Muted text color applied to any element via this modifier.",
				preview: () => html`<span class="mod-muted">Secondary text</span>`,
			},
			{
				className: ".mod-success",
				whenToUse: "Applies Obsidian's success/green color token to text or icon elements.",
				preview: () => html`<span class="mod-success">✔ Saved successfully</span>`,
			},
			{
				className: ".mod-error (text)",
				whenToUse: "Applies Obsidian's error/red color token — use on validation messages.",
				preview: () => html`<span class="mod-error">✗ Invalid value</span>`,
			},
		],
	},
	{
		label: "Workspace chrome",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Window/Workspace",
		entries: [
			{
				className: ".view-header / .view-header-title",
				whenToUse: "Pane header bar, as used by this sandbox's Frame.",
				preview: () => html`
					<div class="view-header">
						<div class="view-header-title">View title</div>
					</div>
				`,
			},
			{
				className: ".view-content",
				whenToUse:
					"The scrollable content area beneath the view header — fills remaining space in the leaf.",
				preview: () => html`
					<div class="view-content" style="height:60px;overflow:auto;">
						<p>Scrollable view content area.</p>
					</div>
				`,
			},
			{
				className: ".workspace-leaf-content",
				whenToUse:
					"Outer wrapper of a leaf's content; useful for targeting the active-leaf border/shadow.",
				preview: () => html`
					<div class="workspace-leaf-content">
						<div class="view-header"><div class="view-header-title">Leaf</div></div>
						<div class="view-content" style="padding:8px;">Content</div>
					</div>
				`,
			},
		],
	},
	{
		label: "Metadata",
		docs: "https://docs.obsidian.md/Reference/CSS+variables/Editor/Properties",
		entries: [
			{
				className: ".metadata-container",
				whenToUse: "Frontmatter property table rendered by Obsidian's properties view.",
				preview: () => html`
					<div class="metadata-container">
						<div class="metadata-property">
							<div class="metadata-property-key">
								<div class="metadata-property-key-input">status</div>
							</div>
							<div class="metadata-property-value">
								<div class="metadata-input-markdown">draft</div>
							</div>
						</div>
					</div>
				`,
			},
		],
	},
];
