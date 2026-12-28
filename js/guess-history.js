export function initializeGuessHistory() {
	const guessList = document.querySelector("#guess-list");
	const searchInput = document.querySelector("#driver-search");
	const searchStatus = document.querySelector("#search-status");

	if (!guessList || !searchInput || !searchStatus) {
		return () => false;
	}

	const guessSlots = Array.from(guessList.querySelectorAll(".guess-slot"));
	let guessCount = 0;

	return function addGuess(champion) {
		if (guessCount >= guessSlots.length) {
			return false;
		}

		const decade = `${Math.floor(champion.season / 10) * 10}s`;
		const attributes = [
			`${champion.driver} - ${champion.season}`,
			decade,
			champion.team,
			champion.wins,
			champion.poles,
			champion.podiums,
			champion.points,
		];
		const row = guessSlots[guessCount];
		const cells = attributes.map((attribute) => {
			const cell = document.createElement("td");
			cell.textContent = String(attribute);
			return cell;
		});

		row.replaceChildren(...cells);
		row.removeAttribute("aria-hidden");
		guessCount += 1;

		if (guessCount === guessSlots.length) {
			searchInput.disabled = true;
			searchInput.placeholder = "All 8 guesses used";
			searchStatus.textContent = "All 8 guesses used.";
			searchStatus.hidden = false;
		}

		return true;
	};
}