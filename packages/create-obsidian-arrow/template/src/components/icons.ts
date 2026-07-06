export const ICON_MAP: Record<string, string> = {
	check: "✓",
	x: "✕",
	"chevron-right": "›",
	"chevron-left": "‹",
	"chevron-down": "⌄",
	more: "⋯",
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
