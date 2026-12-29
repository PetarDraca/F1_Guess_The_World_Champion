import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { renderChampionBackdrop } from "./champion-backdrop.js";

test("champion backdrop lists every champion from newest season to oldest", async () => {
	const champions = JSON.parse(await readFile("js/f1_champions.json", "utf8"));
	const items = [];
	const originalDocument = globalThis.document;
	globalThis.document = {
		createDocumentFragment() {
			return { children: [], append(item) { this.children.push(item); } };
		},
		createElement(tagName) {
			assert.equal(tagName, "li");
			return { textContent: "" };
		},
	};

	try {
		renderChampionBackdrop(champions, {
			replaceChildren(fragment) { items.push(...fragment.children); },
		});

		assert.equal(items.length, champions.length);
		assert.equal(items[0].textContent, "2026 - Kimi Antonelli");
		assert.equal(items.at(-1).textContent, "1950 - Giuseppe Farina");
	} finally {
		globalThis.document = originalDocument;
	}
});