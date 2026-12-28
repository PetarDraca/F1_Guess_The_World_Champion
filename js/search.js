export async function initializeSearch(onSelect) {
	const searchInput = document.querySelector("#driver-search");
	const suggestionsList = document.querySelector("#champion-suggestions");
	const searchStatus = document.querySelector("#search-status");

	if (!searchInput || !suggestionsList || !searchStatus) {
		return;
	}

	let champions = [];
	let matchingChampions = [];
	let activeSuggestionIndex = -1;

	function normalizeSearchText(value) {
		return value
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, " ")
			.trim();
	}

	function hideSuggestions() {
		suggestionsList.hidden = true;
		searchInput.setAttribute("aria-expanded", "false");
		searchInput.removeAttribute("aria-activedescendant");
		activeSuggestionIndex = -1;
	}

	function setSearchStatus(message) {
		searchStatus.textContent = message;
		searchStatus.hidden = message.length === 0;
	}

	function updateActiveSuggestion() {
		const options = suggestionsList.querySelectorAll('[role="option"]');
		options.forEach((option, index) => {
			const isActive = index === activeSuggestionIndex;
			option.setAttribute("aria-selected", String(isActive));
			if (isActive) {
				searchInput.setAttribute("aria-activedescendant", option.id);
				option.scrollIntoView({ block: "nearest" });
			}
		});
		if (activeSuggestionIndex < 0) {
			searchInput.removeAttribute("aria-activedescendant");
		}
	}

	function chooseSuggestion(champion) {
		if (!onSelect(champion)) {
			return;
		}

		searchInput.value = "";
		hideSuggestions();
		if (!searchInput.disabled) {
			setSearchStatus("");
			searchInput.focus();
		}
	}

	function renderSuggestions() {
		const searchTerms = normalizeSearchText(searchInput.value).split(" ").filter(Boolean);
		suggestionsList.replaceChildren();
		matchingChampions = [];
		activeSuggestionIndex = -1;

		if (searchTerms.length === 0) {
			hideSuggestions();
			setSearchStatus("");
			return;
		}

		matchingChampions = champions.filter((champion) => {
			const searchableText = normalizeSearchText(`${champion.driver} ${champion.season}`);
			return searchTerms.every((term) => searchableText.includes(term));
		});

		if (matchingChampions.length === 0) {
			hideSuggestions();
			setSearchStatus("No matching champion seasons.");
			return;
		}

		setSearchStatus("");
		const fragment = document.createDocumentFragment();
		matchingChampions.forEach((champion, index) => {
			const suggestion = document.createElement("li");
			suggestion.id = `champion-suggestion-${index}`;
			suggestion.className = "search-suggestion";
			suggestion.setAttribute("role", "option");
			suggestion.setAttribute("aria-selected", "false");
			suggestion.textContent = `${champion.driver} - ${champion.season}`;
			suggestion.addEventListener("click", () => chooseSuggestion(champion));
			fragment.append(suggestion);
		});

		suggestionsList.append(fragment);
		suggestionsList.hidden = false;
		searchInput.setAttribute("aria-expanded", "true");
	}

	searchInput.addEventListener("input", renderSuggestions);

	searchInput.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			hideSuggestions();
			return;
		}

		if (suggestionsList.hidden || matchingChampions.length === 0) {
			return;
		}

		if (event.key === "ArrowDown") {
			event.preventDefault();
			activeSuggestionIndex = (activeSuggestionIndex + 1) % matchingChampions.length;
			updateActiveSuggestion();
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			activeSuggestionIndex = activeSuggestionIndex <= 0
				? matchingChampions.length - 1
				: activeSuggestionIndex - 1;
			updateActiveSuggestion();
		} else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
			event.preventDefault();
			chooseSuggestion(matchingChampions[activeSuggestionIndex]);
		}
	});

	async function loadChampions() {
		setSearchStatus("Loading champion seasons...");

		try {
			const response = await fetch("js/f1_champions.json");
			if (!response.ok) {
				throw new Error(`Champion data request failed: ${response.status}`);
			}

			const data = await response.json();
			if (!Array.isArray(data)) {
				throw new Error("Champion data must be a list.");
			}

			champions = data.filter((champion) =>
				typeof champion.driver === "string" && Number.isInteger(champion.season)
			);
			if (champions.length === 0) {
				throw new Error("Champion data contains no searchable seasons.");
			}
			searchInput.disabled = false;
			setSearchStatus("");
		} catch (error) {
			setSearchStatus("Champion seasons could not be loaded. Open this page through a local web server.");
			console.error(error);
		}
	}

	await loadChampions();
}