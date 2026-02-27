import {
  getPopulatedRankings,
  getRankingsFromDB,
  getRankingsByFilter
} from "../../../repositories/ranking/ranking.repository.js";
import { getAggregatedWorkoutSubmissionsFromDB } from "../../../repositories/workout/workoutSubmission.repository.js";
import { calculateWorkoutPointsByPhase } from "../utils/classification.utils.js";
import { calculateRanking, saveRankings } from "../utils/ranking.utils.js";

export const getRankings = async (data) => {
  const rankings = await getRankingsByFilter(data);
  // const rankings = await getPopulatedRankings(data);

  return rankings;
};

export const getRankingsBySeason = async (data) => {
  // const rankings = await getRankingsByFilter(data);
  const rankings = await getPopulatedRankings(data);

  return rankings;
};

export const updateRanking = async ({ seasonId }) => {
  let submissions = await getAggregatedWorkoutSubmissionsFromDB({
    season: seasonId,
  });
  submissions = await calculateRanking(seasonId, submissions);
  // return submissions;
  let rankings = await getRankingsFromDB({
    season: seasonId,
  });

  await saveRankings(rankings, submissions);

  // rankings = await getPopulatedRankings();

  return rankings;
};

export const calculateRegularSeasonPoints = async ({ seasonId }) => {
  return await calculateWorkoutPointsByPhase({
    seasonId,
    phaseName: "Regular Season",
  });
};

export const calculatePlayoffPoints = async ({ seasonId }) => {
  return await calculateWorkoutPointsByPhase({
    seasonId,
    phaseName: "Playoff",
  });
};

export const calculateGrandFinalPoints = async ({ seasonId }) => {
  return await calculateWorkoutPointsByPhase({
    seasonId,
    phaseName: "Grand Final",
  });
};
