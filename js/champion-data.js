let championDataRequest;

export function loadChampions() {
	if (!championDataRequest) {
		championDataRequest = fetch("js/f1_champions.json")
			.then((response) => {
				if (!response.ok) {
					throw new Error(`Champion data request failed: ${response.status}`);
				}
				return response.json();
			})
			.then((data) => {
				if (!Array.isArray(data)) {
					throw new Error("Champion data must be a list.");
				}

				const champions = data.filter((champion) =>
					typeof champion.driver === "string" && Number.isInteger(champion.season)
				);
				if (champions.length === 0) {
					throw new Error("Champion data contains no searchable seasons.");
				}
				return champions;
			})
			.catch((error) => {
				championDataRequest = null;
				throw error;
			});
	}

	return championDataRequest;
}