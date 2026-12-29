export function initializeRules() {
	const toggleButton = document.querySelector("#rules-toggle");
	const rulesPanel = document.querySelector("#rules-panel");

	if (!toggleButton || !rulesPanel) {
		return;
	}

	function closeRules() {
		rulesPanel.hidden = true;
		toggleButton.setAttribute("aria-expanded", "false");
	}

	toggleButton.addEventListener("click", () => {
		const isExpanded = toggleButton.getAttribute("aria-expanded") === "true";
		rulesPanel.hidden = isExpanded;
		toggleButton.setAttribute("aria-expanded", String(!isExpanded));
	});

	toggleButton.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && !rulesPanel.hidden) {
			closeRules();
			toggleButton.focus();
		}
	});
}