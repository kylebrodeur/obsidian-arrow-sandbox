import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dev as devCmd } from "../src/commands/dev.mjs";
import { test as testCmd } from "../src/commands/test.mjs";
import { validate } from "../src/commands/validate.mjs";

describe("validate()", () => {
	it("calls runner with all 4 check scripts in order and returns ok:true when all pass", async () => {
		const calls = [];
		const fakeOk = (script) => {
			calls.push(script);
			return 0;
		};

		const result = validate({ runner: fakeOk });

		assert.deepEqual(calls, ["check:css", "check:scope", "check:imports", "typecheck"]);
		assert.equal(result.ok, true);
		assert.equal(result.checks.length, 4);
		assert.deepEqual(
			result.checks.map((c) => c.name),
			["check:css", "check:scope", "check:imports", "typecheck"]
		);
		for (const check of result.checks) {
			assert.equal(check.ok, true);
		}
	});

	it("returns ok:false with failing check when check:scope returns 1", async () => {
		const fakeFailOnScope = (script) => (script === "check:scope" ? 1 : 0);

		const result = validate({ runner: fakeFailOnScope });

		assert.equal(result.ok, false);
		assert.equal(result.checks.length, 4);

		const scopeCheck = result.checks.find((c) => c.name === "check:scope");
		assert.equal(scopeCheck.ok, false);

		const otherChecks = result.checks.filter((c) => c.name !== "check:scope");
		for (const check of otherChecks) {
			assert.equal(check.ok, true);
		}
	});

	it("runs all checks even when one fails (no early exit)", async () => {
		const calls = [];
		const fakeFailFirst = (script) => {
			calls.push(script);
			return script === "check:css" ? 1 : 0;
		};

		validate({ runner: fakeFailFirst });

		assert.deepEqual(calls, ["check:css", "check:scope", "check:imports", "typecheck"]);
	});
});

describe("test()", () => {
	it('calls runner with "test" and returns its status (0)', () => {
		const calls = [];
		const fakeRunner = (script) => {
			calls.push(script);
			return 0;
		};

		const status = testCmd({ runner: fakeRunner });

		assert.deepEqual(calls, ["test"]);
		assert.equal(status, 0);
	});

	it('calls runner with "test" and returns its status (1)', () => {
		const calls = [];
		const fakeRunner = (script) => {
			calls.push(script);
			return 1;
		};

		const status = testCmd({ runner: fakeRunner });

		assert.deepEqual(calls, ["test"]);
		assert.equal(status, 1);
	});
});

describe("dev()", () => {
	it('calls runner with "dev" and returns its status (0)', () => {
		const calls = [];
		const fakeRunner = (script) => {
			calls.push(script);
			return 0;
		};

		const status = devCmd({ runner: fakeRunner });

		assert.deepEqual(calls, ["dev"]);
		assert.equal(status, 0);
	});

	it('calls runner with "dev" and returns non-zero status', () => {
		const calls = [];
		const fakeRunner = (script) => {
			calls.push(script);
			return 2;
		};

		const status = devCmd({ runner: fakeRunner });

		assert.deepEqual(calls, ["dev"]);
		assert.equal(status, 2);
	});
});
