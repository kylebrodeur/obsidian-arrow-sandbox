import { html } from "@arrow-js/core";
import type { ArrowTemplate } from "@arrow-js/core";

/**
 * Obsidian-native checkbox toggle. `enabled` is a getter so the control tracks
 * live state; clicking flips it via `onToggle`. Deep reactivity re-runs only
 * the tracked expressions below — no surrounding list re-render.
 *
 * Built purely on Obsidian's `.checkbox-container`, so it ports 1:1 into a
 * plugin and can sit in any view or component — not just settings.
 */
export const Toggle = (enabled: () => boolean, onToggle: () => void): ArrowTemplate => html`<div
    class="${() => `checkbox-container${enabled() ? " is-enabled" : ""}`}"
    @click="${onToggle}"
  >
    <input type="checkbox" tabindex="0" .checked="${() => enabled()}" />
  </div>`;
