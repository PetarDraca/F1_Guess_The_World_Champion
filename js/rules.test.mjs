import assert from "node:assert/strict";
import test from "node:test";
import { initializeRules } from "./rules.js";

test("rules toggle opens, closes on second press, and closes with Escape", () => {
	const handlers = {};
	const attributes = { "aria-expanded": "false" };
	let focusCount = 0;
	const toggleButton = {
		addEventListener(name, handler) { handlers[name] = handler; },
		getAttribute(name) { return attributes[name]; },
		setAttribute(name, value) { attributes[name] = value; },
		focus() { focusCount += 1; },
	};
	const rulesPanel = { hidden: true };
	const originalDocument = globalThis.document;
	globalThis.document = {
		querySelector(selector) {
			return selector === "#rules-toggle" ? toggleButton : rulesPanel;
		},
	};

	try {
		initializeRules();
		handlers.click();
		assert.equal(rulesPanel.hidden, false);
		assert.equal(attributes["aria-expanded"], "true");

		handlers.click();
		assert.equal(rulesPanel.hidden, true);
		assert.equal(attributes["aria-expanded"], "false");

		handlers.click();
		handlers.keydown({ key: "Escape" });
		assert.equal(rulesPanel.hidden, true);
		assert.equal(attributes["aria-expanded"], "false");
		assert.equal(focusCount, 1);
	} finally {
		globalThis.document = originalDocument;
	}
});