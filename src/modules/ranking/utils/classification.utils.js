import { getRankingsFromDB } from "../../../repositories/ranking/ranking.repository.js";

/**
 * Calculates workout points for a specific phase of a season.
 *
 * @param {string} seasonId - The ID of the season
 * @param {string} phaseName - One of: "Regular Season", "Playoff", "Grand Final"
 */
export const calculateWorkoutPointsByPhase = async ({
  seasonId,
  phaseName,
}) => {
  const rankings = await getRankingsFromDB({ season: seasonId });

  // Define multiplier and prior phase names for accumulation
  const phaseConfig = {
    "Regular Season": { multiplier: 1, dependsOn: null },
    Playoff: { multiplier: 1.5, dependsOn: "Regular Season" },
    "Grand Final": { multiplier: 2, dependsOn: "Playoff" },
  };

  if (!phaseConfig[phaseName]) {
    throw new Error(`Invalid phase name: ${phaseName}`);
  }

  const { multiplier, dependsOn } = phaseConfig[phaseName];

  for (const ranking of rankings) {
    const currentPhase = ranking.phases.find((p) => p.phase === phaseName);
    if (!currentPhase) continue;

    let basePoints = 0;

    // Include previous phase points if applicable
    if (dependsOn) {
      const previousPhase = ranking.phases.find((p) => p.phase === dependsOn);
      basePoints = previousPhase?.points || 0;
    }

    const workoutPoints = (currentPhase.workouts || []).reduce(
      (sum, workout) => {
        return sum + (workout.points || 0) * multiplier;
      },
      0
    );

    currentPhase.points = basePoints + workoutPoints;

    await ranking.save();
  }

  return rankings;
};
