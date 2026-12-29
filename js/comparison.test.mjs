import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareChampionGuess, initializeComparison } from "./comparison.js";
import { initializeGuessHistory } from "./guess-history.js";

const answer = {
	driver: "Fernando Alonso",
	season: 2005,
	team: "Renault",
	wins: 7,
	poles: 6,
	podiums: 15,
	points: 133,
};
const answerCareerTeams = ["Renault", "McLaren", "Ferrari"];

function guess(overrides = {}) {
	return { ...answer, ...overrides };
}

test("decade is exact or one adjacent decade, with no arrow", () => {
	assert.deepEqual(compareChampionGuess(guess(), answer, answerCareerTeams).decade, { state: "correct", arrow: null });
	assert.equal(compareChampionGuess(guess({ season: 1995 }), answer, answerCareerTeams).decade.state, "close");
	assert.equal(compareChampionGuess(guess({ season: 2015 }), answer, answerCareerTeams).decade.state, "close");
	assert.equal(compareChampionGuess(guess({ season: 1985 }), answer, answerCareerTeams).decade.state, "neutral");
});

test("team is exact, a career team, or unrelated", () => {
	assert.equal(compareChampionGuess(guess(), answer, answerCareerTeams).team.state, "correct");
	assert.equal(compareChampionGuess(guess({ team: "Ferrari" }), answer, answerCareerTeams).team.state, "close");
	assert.equal(compareChampionGuess(guess({ team: "Brawn" }), answer, answerCareerTeams).team.state, "neutral");
});

test("slash-separated constructor labels match their career-team components", () => {
	const fangio = {
		driver: "Juan Manuel Fangio",
		season: 1954,
		team: "Maserati / Mercedes",
		wins: 6,
		poles: 5,
		podiums: 7,
		points: 42,
	};
	const result = compareChampionGuess(
		{ ...fangio, season: 1955, team: "Mercedes" },
		fangio,
		["Alfa Romeo", "Maserati", "Mercedes", "Ferrari"]
	);
	assert.equal(result.team.state, "close");
});

test("wins and poles use a one-result tolerance and point toward the answer", () => {
	const oneLow = compareChampionGuess(guess({ wins: 6, poles: 5 }), answer, answerCareerTeams);
	assert.deepEqual(oneLow.wins, { state: "close", arrow: "up" });
	assert.deepEqual(oneLow.poles, { state: "close", arrow: "up" });

	const oneHigh = compareChampionGuess(guess({ wins: 8, poles: 7 }), answer, answerCareerTeams);
	assert.deepEqual(oneHigh.wins, { state: "close", arrow: "down" });
	assert.deepEqual(oneHigh.poles, { state: "close", arrow: "down" });

	const outsideTolerance = compareChampionGuess(guess({ wins: 5, poles: 8 }), answer, answerCareerTeams);
	assert.deepEqual(outsideTolerance.wins, { state: "neutral", arrow: "up" });
	assert.deepEqual(outsideTolerance.poles, { state: "neutral", arrow: "down" });
});

test("podiums use an inclusive two-result tolerance", () => {
	assert.deepEqual(compareChampionGuess(guess({ podiums: 13 }), answer, answerCareerTeams).podiums, { state: "close", arrow: "up" });
	assert.deepEqual(compareChampionGuess(guess({ podiums: 17 }), answer, answerCareerTeams).podiums, { state: "close", arrow: "down" });
	assert.deepEqual(compareChampionGuess(guess({ podiums: 12 }), answer, answerCareerTeams).podiums, { state: "neutral", arrow: "up" });
	assert.deepEqual(compareChampionGuess(guess({ podiums: 18 }), answer, answerCareerTeams).podiums, { state: "neutral", arrow: "down" });
});

test("points use an inclusive ten-point tolerance", () => {
	assert.deepEqual(compareChampionGuess(guess({ points: 123 }), answer, answerCareerTeams).points, { state: "close", arrow: "up" });
	assert.deepEqual(compareChampionGuess(guess({ points: 143 }), answer, answerCareerTeams).points, { state: "close", arrow: "down" });
	assert.deepEqual(compareChampionGuess(guess({ points: 122 }), answer, answerCareerTeams).points, { state: "neutral", arrow: "up" });
	assert.deepEqual(compareChampionGuess(guess({ points: 144 }), answer, answerCareerTeams).points, { state: "neutral", arrow: "down" });
});

test("only the exact driver-season pair is a win", () => {
	assert.equal(compareChampionGuess(guess({ driver: "FERNANDO ALONSO" }), answer, answerCareerTeams).isCorrectAnswer, true);
	assert.equal(compareChampionGuess(guess({ season: 2006 }), answer, answerCareerTeams).isCorrectAnswer, false);
	assert.equal(compareChampionGuess(guess({ driver: "Lewis Hamilton" }), answer, answerCareerTeams).isCorrectAnswer, false);
});

test("winning guess waits for the row animation before revealing the image and caption", async () => {
	let finishCellAnimations;
	let finishImageAnimation;
	let finishCaptionAnimation;
	const cellAnimationsFinished = new Promise((resolve) => {
		finishCellAnimations = resolve;
	});
	const imageAnimationFinished = new Promise((resolve) => {
		finishImageAnimation = resolve;
	});
	const captionAnimationFinished = new Promise((resolve) => {
		finishCaptionAnimation = resolve;
	});
	const row = {
		cells: [],
		classList: { add() {} },
		replaceChildren(...cells) { this.cells = cells; },
		removeAttribute() {},
	};
	const input = { disabled: false, placeholder: "Search" };
	const status = { textContent: "", hidden: true };
	const mysteryBox = {
		children: [],
		attributes: {},
		replaceChildren(...children) { this.children = children; },
		append(...children) { this.children.push(...children); },
		setAttribute(name, value) { this.attributes[name] = value; },
	};
	const playAgainButton = {
		hidden: true,
		eventHandlers: {},
		addEventListener(name, handler) { this.eventHandlers[name] = handler; },
	};
	const originalDocument = globalThis.document;
	const originalWindow = globalThis.window;
	let reloadCount = 0;
	globalThis.window = { location: { reload() { reloadCount += 1; } } };
	globalThis.document = {
		querySelector(selector) {
			return selector === "#guess-list"
				? { querySelectorAll: () => [row] }
				: selector === "#driver-search" ? input
					: selector === "#mystery-box" ? mysteryBox
						: selector === "#play-again" ? playAgainButton : status;
		},
		createElement(tagName) {
			const element = {
				tagName,
				textContent: "",
				classList: { add(...classes) { this.classes = classes; } },
				setAttribute() {},
				append() {},
			};
			if (tagName === "td") {
				element.getAnimations = () => [{ finished: cellAnimationsFinished }];
			} else if (tagName === "img") {
				element.getAnimations = () => [{ finished: imageAnimationFinished }];
			} else if (tagName === "span") {
				element.getAnimations = () => [{ finished: captionAnimationFinished }];
			}
			return element;
		},
	};

	try {
		const addGuess = initializeGuessHistory((candidate) =>
			compareChampionGuess(candidate, answer, answerCareerTeams)
		);
		assert.equal(addGuess({ ...answer, image: "assets/images/2005-Fernando-Alonso-1.webp" }), true);
		assert.equal(row.cells.length, 7);
		assert.ok(row.cells.every((cell) => cell.classList.classes.includes("comparison-cell--correct")));
		assert.equal(input.disabled, true);
		assert.equal(mysteryBox.children.length, 0);
		assert.equal(addGuess(answer), false);

		finishCellAnimations();
		await new Promise((resolve) => setImmediate(resolve));

		assert.equal(mysteryBox.children[0].src, "assets/images/2005-Fernando-Alonso-1.webp");
		assert.equal(mysteryBox.children[0].alt, "Fernando Alonso, 2005 Formula One World Champion");
		assert.equal(mysteryBox.children.length, 1);
		assert.equal(mysteryBox.attributes["aria-label"], mysteryBox.children[0].alt);

	finishImageAnimation();
	await new Promise((resolve) => setImmediate(resolve));
	assert.equal(mysteryBox.children[1].textContent, "2005 - Fernando Alonso");
		assert.equal(playAgainButton.hidden, true);

		finishCaptionAnimation();
		await new Promise((resolve) => setImmediate(resolve));
		assert.equal(playAgainButton.hidden, false);
		playAgainButton.eventHandlers.click();
		assert.equal(reloadCount, 1);
	} finally {
		globalThis.document = originalDocument;
		if (originalWindow === undefined) {
			delete globalThis.window;
		} else {
			globalThis.window = originalWindow;
		}
	}
});

test("every champion record points to an existing season image", async () => {
	const champions = JSON.parse(await readFile("js/f1_champions.json", "utf8"));
	assert.equal(champions.length, 77);
	await Promise.all(champions.map((champion) => readFile(champion.image)));
});

test("career-team data covers every champion and resolves the answer driver's teams", async () => {
	const champions = JSON.parse(await readFile("js/f1_champions.json", "utf8"));
	const careerData = JSON.parse(await readFile("js/f1_champion_career_teams.json", "utf8"));
	const normalize = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
	const careerDrivers = new Set(careerData.map((record) => normalize(record.driver)));
	const missingDrivers = [...new Set(champions.map((record) => record.driver))]
		.filter((driver) => !careerDrivers.has(normalize(driver)));
	assert.deepEqual(missingDrivers, []);

	const originalFetch = globalThis.fetch;
	globalThis.fetch = async () => ({ ok: true, json: async () => careerData });
	try {
		const compare = await initializeComparison(answer);
		assert.equal(compare(guess({ team: "Ferrari" })).team.state, "close");
	} finally {
		globalThis.fetch = originalFetch;
	}
});