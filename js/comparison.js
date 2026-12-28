function normalizeLabel(value) {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();
}

function compareNumber(guessValue, answerValue, tolerance) {
	if (guessValue === answerValue) {
		return { state: "correct", arrow: null };
	}

	const difference = Math.abs(answerValue - guessValue);
	return {
		state: difference <= tolerance ? "close" : "neutral",
		arrow: answerValue > guessValue ? "up" : "down",
	};
}

function compareDecade(guessSeason, answerSeason) {
	const guessDecade = Math.floor(guessSeason / 10) * 10;
	const answerDecade = Math.floor(answerSeason / 10) * 10;

	if (guessDecade === answerDecade) {
		return { state: "correct", arrow: null };
	}

	return {
		state: Math.abs(answerDecade - guessDecade) === 10 ? "close" : "neutral",
		arrow: null,
	};
}

function teamParts(team) {
	return team.split("/").map((part) => normalizeLabel(part));
}

export function compareChampionGuess(guess, answer, answerCareerTeams) {
	const isCorrectAnswer =
		normalizeLabel(guess.driver) === normalizeLabel(answer.driver) &&
		guess.season === answer.season;
	const answerTeams = answerCareerTeams.map(normalizeLabel);
	const guessedTeamParts = teamParts(guess.team);
	const teamMatchesAnswer = normalizeLabel(guess.team) === normalizeLabel(answer.team);
	const teamMatchesCareer = guessedTeamParts.some((team) => answerTeams.includes(team));

	return {
		isCorrectAnswer,
		driverSeason: { state: isCorrectAnswer ? "correct" : "neutral", arrow: null },
		decade: compareDecade(guess.season, answer.season),
		team: {
			state: teamMatchesAnswer ? "correct" : teamMatchesCareer ? "close" : "neutral",
			arrow: null,
		},
		wins: compareNumber(guess.wins, answer.wins, 1),
		poles: compareNumber(guess.poles, answer.poles, 1),
		podiums: compareNumber(guess.podiums, answer.podiums, 2),
		points: compareNumber(guess.points, answer.points, 10),
	};
}

export async function initializeComparison(answer) {
	const response = await fetch("js/f1_champion_career_teams.json");
	if (!response.ok) {
		throw new Error(`Career-team data request failed: ${response.status}`);
	}

	const data = await response.json();
	if (!Array.isArray(data)) {
		throw new Error("Career-team data must be a list.");
	}

	const answerRecord = data.find((record) =>
		normalizeLabel(record.driver) === normalizeLabel(answer.driver)
	);
	if (!answerRecord || !Array.isArray(answerRecord.careerTeams)) {
		throw new Error(`Career teams are missing for ${answer.driver}.`);
	}

	return (guess) => compareChampionGuess(guess, answer, answerRecord.careerTeams);
}