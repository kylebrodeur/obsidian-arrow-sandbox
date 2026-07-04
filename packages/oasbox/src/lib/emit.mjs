import chalk from "chalk";

/**
 * Emit a result either as machine-readable JSON or a human summary.
 *
 * When `json` is true, writes `JSON.stringify(data) + "\n"` to stdout.
 * Otherwise, writes a chalk-formatted human summary: green ✓ for created
 * files / ok statuses, red for errors.
 */
export function emit(data, { json = false } = {}) {
	if (json) {
		process.stdout.write(`${JSON.stringify(data)}\n`);
		return;
	}
	process.stdout.write(`${humanize(data)}\n`);
}

function humanize(data) {
	if (data == null) return chalk.green("✓ ok");

	const lines = [];

	if (Array.isArray(data.errors) && data.errors.length > 0) {
		for (const err of data.errors) lines.push(chalk.red(`✗ ${format(err)}`));
	}

	if (Array.isArray(data.created) && data.created.length > 0) {
		for (const file of data.created) lines.push(chalk.green(`✓ ${format(file)}`));
	}

	if (typeof data.message === "string") {
		lines.push(chalk.green(`✓ ${data.message}`));
	}

	if (lines.length === 0) {
		// Fall back to a readable, non-JSON key/value dump.
		if (typeof data === "object") {
			for (const [key, value] of Object.entries(data)) {
				lines.push(`${chalk.dim(key)}: ${format(value)}`);
			}
		} else {
			lines.push(chalk.green(`✓ ${format(data)}`));
		}
	}

	return lines.join("\n") || chalk.green("✓ ok");
}

function format(value) {
	return typeof value === "string" ? value : String(value);
}
