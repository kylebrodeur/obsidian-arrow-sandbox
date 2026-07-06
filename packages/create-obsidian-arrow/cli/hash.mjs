import { createHash } from "node:crypto";

/**
 * Canonical source hashing for refresh's primitive update-detection.
 *
 * Refresh must tell an *unmodified* framework primitive (safe to auto-update)
 * from one the user edited (must be preserved). Hashing the raw bytes would flag
 * a file that biome merely reformatted, so we normalize first: drop `import …;`
 * lines (the legit delta — a project may reorder/add imports) and collapse
 * whitespace, then SHA-256. Mirrors the porting-parity canonical form; the two
 * don't need to match each other, only be internally consistent (sync builds the
 * manifest and refresh compares with this same function).
 */

// Whole `import …;` statement; `[^;]*` crosses newlines for multi-line imports.
const IMPORT_STATEMENT = /^[ \t]*import\b[^;]*;[ \t]*$/gm;

export function canonicalize(text) {
	const lines = text
		.replace(IMPORT_STATEMENT, "")
		.replace(/\r\n/g, "\n")
		.split("\n")
		.map((line) => line.replace(/[ \t]+$/, ""));

	const collapsed = [];
	let lastBlank = false;
	for (const line of lines) {
		const blank = line === "";
		if (blank && lastBlank) continue;
		collapsed.push(line);
		lastBlank = blank;
	}
	while (collapsed.length > 0 && collapsed[0] === "") collapsed.shift();
	while (collapsed.length > 0 && collapsed[collapsed.length - 1] === "") collapsed.pop();

	return `${collapsed.join("\n")}\n`;
}

/** SHA-256 hex of the canonical source. */
export function canonicalHash(text) {
	return createHash("sha256").update(canonicalize(text), "utf8").digest("hex");
}
