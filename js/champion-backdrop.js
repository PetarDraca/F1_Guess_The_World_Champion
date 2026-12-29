export function renderChampionBackdrop(champions, listElement) {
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

export async function initializeChampionBackdrop() {
	const listElement = document.querySelector("#champion-backdrop-list");	
	if (!listElement) {
		return;
	}

	try {
		const response = await fetch("js/f1_champions.json");
		if (!response.ok) {
			throw new Error(`Champion data request failed: ${response.status}`);
		}

		const champions = await response.json();
		if (!Array.isArray(champions)) {
			throw new Error("Champion data must be a list.");
		}

		renderChampionBackdrop(champions, listElement);
	} catch (error) {
		console.error("Could not load the champion background list.", error);
	}
}

if (typeof document !== "undefined") {
	initializeChampionBackdrop();
}