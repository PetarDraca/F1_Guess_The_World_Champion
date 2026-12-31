export function initializeGuessHistory(compareGuess, targetChampion) {
	const guessList = document.querySelector("#guess-list");
	const searchInput = document.querySelector("#driver-search");
	const searchStatus = document.querySelector("#search-status");
	const mysteryBox = document.querySelector("#mystery-box");
	const playAgainButton = document.querySelector("#play-again");

	if (!guessList || !searchInput || !searchStatus || !mysteryBox || !playAgainButton) {
		return () => false;
	}

	const guessSlots = Array.from(guessList.querySelectorAll(".guess-slot"));
	let guessCount = 0;
	let gameWon = false;

	function afterAnimations(elements, callback) {
		const animations = elements.flatMap((element) =>
			typeof element.getAnimations === "function" ? element.getAnimations() : []
		);

		if (animations.length === 0) {
			callback();
			return;
		}

		Promise.all(animations.map((animation) => animation.finished.catch(() => {})))
			.then(callback);
	}

	function revealChampion(champion) {
		const championImage = document.createElement("img");
		championImage.className = "champion-reveal-image";
		championImage.src = champion.image;
		championImage.alt = `${champion.driver}, ${champion.season} Formula One World Champion`;

		mysteryBox.replaceChildren(championImage);
		mysteryBox.setAttribute("aria-label", championImage.alt);

		afterAnimations([championImage], () => {
			const championCaption = document.createElement("span");
			championCaption.className = "mystery-caption";
			championCaption.textContent = `${champion.season} - ${champion.driver}`;
			mysteryBox.append(championCaption);
			afterAnimations([championCaption], () => {
				playAgainButton.hidden = false;
			});
		});
	}

	function revealAfterCellAnimations(cells, champion) {
		afterAnimations(cells, () => revealChampion(champion));
	}

	playAgainButton.addEventListener("click", () => window.location.reload());

	return function addGuess(champion) {
		if (gameWon || guessCount >= guessSlots.length) {
			return false;
		}

		const comparison = compareGuess(champion);
		const decade = `${Math.floor(champion.season / 10) * 10}s`;
		const attributes = [
			{ value: `${champion.driver} - ${champion.season}`, comparison: comparison.driverSeason },
			{ value: decade, comparison: comparison.decade },
			{ value: champion.team, comparison: comparison.team },
			{ value: champion.wins, comparison: comparison.wins },
			{ value: champion.poles, comparison: comparison.poles },
			{ value: champion.podiums, comparison: comparison.podiums },
			{ value: champion.points, comparison: comparison.points },
		];
		const row = guessSlots[guessCount];
		const cells = attributes.map(({ value, comparison: attributeComparison }) => {
			const cell = document.createElement("td");
			const state = comparison.isCorrectAnswer ? "correct" : attributeComparison.state;
			cell.classList.add("comparison-cell", `comparison-cell--${state}`);
			cell.textContent = String(value);

			if (!comparison.isCorrectAnswer && attributeComparison.arrow) {
				const arrow = document.createElement("span");
				arrow.className = "comparison-arrow";
				arrow.setAttribute("role", "img");
				arrow.setAttribute(
					"aria-label",
					attributeComparison.arrow === "up" ? "Answer is higher" : "Answer is lower"
				);
				arrow.textContent = attributeComparison.arrow === "up" ? "↑" : "↓";
				cell.append(" ", arrow);
			}

			return cell;
		});

		row.replaceChildren(...cells);
		row.removeAttribute("aria-hidden");
		guessCount += 1;

		if (comparison.isCorrectAnswer) {
			gameWon = true;
			searchInput.disabled = true;
			revealAfterCellAnimations(cells, champion);
		} else if (guessCount === guessSlots.length) {
			searchInput.disabled = true;
			searchInput.placeholder = "All 8 guesses used";
			searchStatus.textContent = "All 8 guesses used.";
			searchStatus.hidden = false;
			revealAfterCellAnimations(cells, targetChampion);
		}

		return true;
	};
}