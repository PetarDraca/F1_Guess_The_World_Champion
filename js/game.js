let targetChampion = null;

export function selectRandomChampion(champions, random = Math.random) {
	if (!Array.isArray(champions) || champions.length === 0) {
		throw new Error("Cannot select a champion from an empty list.");
	}

	const randomIndex = Math.floor(random() * champions.length);
	return champions[randomIndex];
}

export async function initializeGame() {
	const response = await fetch("js/f1_champions.json");
	if (!response.ok) {
		throw new Error(`Champion data request failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		throw new Error("Champion data must be a list.");
	}

	const champions = data.filter((champion) =>
		typeof champion.driver === "string" && Number.isInteger(champion.season)
	);
	targetChampion = selectRandomChampion(champions);
	return targetChampion;
}

export function getTargetChampion() {
	return targetChampion;
}