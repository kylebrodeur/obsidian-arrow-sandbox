import type { ArrowExpression } from "@arrow-js/core";

export const ICON_MAP: Record<string, string> = {
	check: "✓",
	x: "✕",
	"chevron-right": "›",
	"chevron-down": "⌄",
	loader: "◌",
	search: "⌕",
	file: "◻",
	folder: "◱",
	info: "ℹ",
	warning: "⚠",
	error: "✕",
};

export function icon(name: string): string {
	return ICON_MAP[name] ?? "•";
}
