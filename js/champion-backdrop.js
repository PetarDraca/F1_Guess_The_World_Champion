import { loadChampions } from "./champion-data.js";

function renderChampionBackdrop(champions, listElement) {
	const orderedChampions = [...champions]
		.filter((champion) => typeof champion.driver === "string" && Number.isInteger(champion.season))
		.sort((first, second) => second.season - first.season);
	const fragment = document.createDocumentFragment();

	orderedChampions.forEach((champion) => {
		const item = document.createElement("li");
		item.textContent = `${champion.season} - ${champion.driver}`;
		fragment.append(item);
	});

	listElement.replaceChildren(fragment);
}

async function initializeChampionBackdrop() {
	const listElement = document.querySelector("#champion-backdrop-list");
	if (!listElement) {
		return;
	}

	try {
		renderChampionBackdrop(await loadChampions(), listElement);
	} catch (error) {
		console.error("Could not load the champion background list.", error);
	}
}

if (typeof document !== "undefined") {
	initializeChampionBackdrop();
}