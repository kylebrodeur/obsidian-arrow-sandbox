/**
 * Icon system — Lucide icons rendered as inline SVG via Arrow's .innerHTML
 * property binding. Synchronous (no sweep), reactive (getter tracks dependencies),
 * respects Obsidian's --icon-* CSS custom properties.
 *
 * Usage in Arrow templates:
 *   ${icon("search")}                    → default size (--icon-m)
 *   ${icon("search", "--icon-l")}        → specific size token
 *   iconSvg("search", "--icon-xl")       → raw SVG string for canvas previews
 *   iconNames()                          → all registered icon names (for the Icons reference page)
 *
 * Custom icons: see https://github.com/lucide-icons/lucide/blob/main/CONTRIBUTING.md
 * for icon design principles and templates. Custom icons should follow the same
 * 24×24 viewBox, currentColor stroke, rounded linecap/linejoin conventions.
 */

import type { ArrowTemplate } from "@arrow-js/core";
import { html } from "@arrow-js/core";
import {
	// Lucide Labs — experimental icons (https://lucide.dev/guide/lucide/advanced/with-lucide-lab)
	copyText as LabCopyText,
	featherText as LabFeatherText,
	gridLines as LabGridLines,
	tab as LabTab,
	tabPlus as LabTabPlus,
	tabX as LabTabX,
	targetArrow as LabTargetArrow,
	toast as LabToast,
} from "@lucide/lab";
import {
	AlertCircle,
	AlertTriangle,
	Archive,
	ArrowLeft,
	ArrowRight,
	AtSign,
	Book,
	Bookmark,
	Calendar,
	Check,
	CheckCircle,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	Clock,
	Code,
	Command,
	Compass,
	Copy,
	Cpu,
	Database,
	Download,
	Edit2,
	Eye,
	EyeOff,
	File,
	FileText,
	Filter,
	Folder,
	FolderOpen,
	GitBranch,
	Globe,
	Grid,
	Hash,
	Heart,
	Home,
	Image,
	Inbox,
	Info,
	Key,
	LayoutDashboard,
	Link,
	List,
	Loader2,
	Lock,
	Mail,
	MapPin,
	Maximize2,
	Minimize2,
	Minus,
	Moon,
	MoreHorizontal,
	MoreVertical,
	Music,
	PanelLeft,
	PanelRight,
	Pencil,
	Pin,
	Plus,
	RefreshCw,
	Search,
	Send,
	Server,
	Settings,
	Settings2,
	Shield,
	SortAsc,
	Star,
	Sun,
	Tag,
	Terminal,
	Trash2,
	Unlock,
	Upload,
	User,
	Users,
	Video,
	X,
	XCircle,
	Zap,
} from "lucide";

// Lucide icon node: array of [tagName, attrMap] pairs representing SVG children.
type LucideNode = [string, Record<string, string>];
type LucideIconData = LucideNode[];

/** All icons available to `icon()` and the Icons reference page. */
export const ICON_MAP: Record<string, LucideIconData> = {
	// Directional
	"chevron-right": ChevronRight as unknown as LucideIconData,
	"chevron-left": ChevronLeft as unknown as LucideIconData,
	"chevron-down": ChevronDown as unknown as LucideIconData,
	"chevron-up": ChevronUp as unknown as LucideIconData,
	"arrow-right": ArrowRight as unknown as LucideIconData,
	"arrow-left": ArrowLeft as unknown as LucideIconData,
	// Actions
	check: Check as unknown as LucideIconData,
	x: X as unknown as LucideIconData,
	plus: Plus as unknown as LucideIconData,
	minus: Minus as unknown as LucideIconData,
	copy: Copy as unknown as LucideIconData,
	download: Download as unknown as LucideIconData,
	upload: Upload as unknown as LucideIconData,
	trash: Trash2 as unknown as LucideIconData,
	edit: Edit2 as unknown as LucideIconData,
	pencil: Pencil as unknown as LucideIconData,
	pin: Pin as unknown as LucideIconData,
	refresh: RefreshCw as unknown as LucideIconData,
	send: Send as unknown as LucideIconData,
	archive: Archive as unknown as LucideIconData,
	// Status / feedback
	info: Info as unknown as LucideIconData,
	warning: AlertTriangle as unknown as LucideIconData,
	error: XCircle as unknown as LucideIconData,
	"alert-circle": AlertCircle as unknown as LucideIconData,
	"check-circle": CheckCircle as unknown as LucideIconData,
	loader: Loader2 as unknown as LucideIconData,
	// Files & folders
	file: File as unknown as LucideIconData,
	"file-text": FileText as unknown as LucideIconData,
	folder: Folder as unknown as LucideIconData,
	"folder-open": FolderOpen as unknown as LucideIconData,
	// Navigation & search
	search: Search as unknown as LucideIconData,
	filter: Filter as unknown as LucideIconData,
	"sort-asc": SortAsc as unknown as LucideIconData,
	compass: Compass as unknown as LucideIconData,
	"map-pin": MapPin as unknown as LucideIconData,
	// UI chrome
	more: MoreHorizontal as unknown as LucideIconData,
	"more-vertical": MoreVertical as unknown as LucideIconData,
	settings: Settings as unknown as LucideIconData,
	"settings-2": Settings2 as unknown as LucideIconData,
	"layout-dashboard": LayoutDashboard as unknown as LucideIconData,
	"panel-left": PanelLeft as unknown as LucideIconData,
	"panel-right": PanelRight as unknown as LucideIconData,
	grid: Grid as unknown as LucideIconData,
	list: List as unknown as LucideIconData,
	maximize: Maximize2 as unknown as LucideIconData,
	minimize: Minimize2 as unknown as LucideIconData,
	// Identity & social
	user: User as unknown as LucideIconData,
	users: Users as unknown as LucideIconData,
	star: Star as unknown as LucideIconData,
	heart: Heart as unknown as LucideIconData,
	bookmark: Bookmark as unknown as LucideIconData,
	tag: Tag as unknown as LucideIconData,
	hash: Hash as unknown as LucideIconData,
	"at-sign": AtSign as unknown as LucideIconData,
	// Communication
	mail: Mail as unknown as LucideIconData,
	inbox: Inbox as unknown as LucideIconData,
	// Media & content
	image: Image as unknown as LucideIconData,
	video: Video as unknown as LucideIconData,
	music: Music as unknown as LucideIconData,
	book: Book as unknown as LucideIconData,
	code: Code as unknown as LucideIconData,
	// Time
	clock: Clock as unknown as LucideIconData,
	calendar: Calendar as unknown as LucideIconData,
	// Security
	lock: Lock as unknown as LucideIconData,
	unlock: Unlock as unknown as LucideIconData,
	key: Key as unknown as LucideIconData,
	shield: Shield as unknown as LucideIconData,
	// Links
	link: Link as unknown as LucideIconData,
	globe: Globe as unknown as LucideIconData,
	// Developer
	terminal: Terminal as unknown as LucideIconData,
	command: Command as unknown as LucideIconData,
	"git-branch": GitBranch as unknown as LucideIconData,
	database: Database as unknown as LucideIconData,
	server: Server as unknown as LucideIconData,
	cpu: Cpu as unknown as LucideIconData,
	// Navigation & chrome
	home: Home as unknown as LucideIconData,
	moon: Moon as unknown as LucideIconData,
	sun: Sun as unknown as LucideIconData,
	// Misc
	zap: Zap as unknown as LucideIconData,
	eye: Eye as unknown as LucideIconData,
	"eye-off": EyeOff as unknown as LucideIconData,
	// Lucide Labs — experimental icons; subject to change in future releases
	"lab-copy-text": LabCopyText as unknown as LucideIconData,
	"lab-feather-text": LabFeatherText as unknown as LucideIconData,
	"lab-grid-lines": LabGridLines as unknown as LucideIconData,
	"lab-tab": LabTab as unknown as LucideIconData,
	"lab-tab-plus": LabTabPlus as unknown as LucideIconData,
	"lab-tab-x": LabTabX as unknown as LucideIconData,
	"lab-target-arrow": LabTargetArrow as unknown as LucideIconData,
	"lab-toast": LabToast as unknown as LucideIconData,
};

// ── Rendering ─────────────────────────────────────────────────────────────

/**
 * Build an SVG string from a Lucide icon's node array. Respects Obsidian's
 * --icon-* CSS custom properties so the icon scales and strokes with the theme.
 */
function buildSvg(
	nodes: LucideIconData,
	sizeVar = "--icon-m",
	strokeVar = "--icon-m-stroke-width"
): string {
	const shapes = nodes
		.map(([tag, attrs]) => {
			const attrStr = Object.entries(attrs)
				.map(([k, v]) => `${k}="${v}"`)
				.join(" ");
			return `<${tag} ${attrStr}/>`;
		})
		.join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" width="var(${sizeVar})" height="var(${sizeVar})" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="var(${strokeVar})" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
}

// Pre-render all icons at module load time so `icon()` has zero runtime cost.
const SVG_CACHE = Object.fromEntries(
	Object.entries(ICON_MAP).map(([name, nodes]) => [name, buildSvg(nodes)])
);

/**
 * Return an Arrow template that renders a Lucide icon via `.innerHTML`.
 * Synchronous — no DOM sweep needed. Reactive when used inside a reactive slot.
 * Change `sizeVar` to pick a different Obsidian size token (e.g. "--icon-l").
 */
export function icon(name: string, sizeVar?: string): ArrowTemplate {
	const svgStr = sizeVar ? buildSvg(ICON_MAP[name] ?? [], sizeVar) : SVG_CACHE[name];
	if (!svgStr) {
		// Unknown name — render nothing; log in dev to catch typos.
		if (import.meta.env?.DEV) console.warn(`[icons] unknown icon: "${name}"`);
		return html`<span class="oas-icon oas-icon--missing" title="${name}"></span>`;
	}
	// Safe: svgStr is built entirely from Lucide's static icon node arrays (never
	// from user input), so there is no XSS surface. The .innerHTML binding is
	// intentional — it is the only Arrow v1 mechanism that injects raw SVG markup
	// synchronously without a post-render DOM sweep.
	return html`<span class="oas-icon" .innerHTML="${() => svgStr}"></span>`;
}

/**
 * Raw SVG string for a named icon at a given size — used by the Icons reference
 * canvas and any context where an ArrowTemplate slot can't be used.
 */
export function iconSvg(name: string, sizeVar = "--icon-m", strokeVar?: string): string {
	const nodes = ICON_MAP[name];
	if (!nodes) return "";
	return buildSvg(nodes, sizeVar, strokeVar);
}

/** All registered icon names, sorted alphabetically. */
export function iconNames(): string[] {
	return Object.keys(ICON_MAP).sort();
}
