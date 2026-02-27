import { getChallengeRanking } from "../../modules/challenges/services/challenges.services.js";
import { getAllChallengeResultsFromDB } from "../../repositories/challenges/challengeResult.repository.js";
import { getChallengeByIdFromDB } from "../../repositories/challenges/challenges.repository.js";
import { getIO } from "../../utils/common/utils/socket.js";

// Comparator functions based on unit
const comparators = {
  kg: (a, b) => b.finalScore - a.finalScore, // Higher is better
  reps: (a, b) => b.finalScore - a.finalScore, // Higher is better
  time: (a, b) => a.finalScore - b.finalScore, // Lower is better
};

// Sort results based on unit comparator
const sortResultsByUnit = (results, unit) => {
  const comparator = comparators[unit];
  if (comparator) {
    results.sort(comparator);
  }
  return results;
};

// Assign rank and points based on sorted results
const assignRanksAndPoints = async (results) => {
  const totalParticipants = results.length;

  let currentRank = 1;
  let currentPoints = totalParticipants;

  let i = 0;
  while (i < results.length) {
    const currentScore = results[i].finalScore;

    // Gather all tied participants
    const tieGroup = [results[i]];
    let j = i + 1;
    while (j < results.length && results[j].finalScore === currentScore) {
      tieGroup.push(results[j]);
      j++;
    }

    // Assign same points and current rank to all in the tie group
    for (const result of tieGroup) {
      result.rank = currentRank;
      result.points = currentPoints;
      await result.save();
      currentRank++; // Always increment rank
    }

    // Points drop by number of people in tie group
    currentPoints -= tieGroup.length;

    i = j; // Move to next group
  }
};

// Main function
export const recalculateChallengeRanking = async (challengeId) => {
  try {
    // Run DB calls in parallel
    const [challengeDoc, results] = await Promise.all([
      getChallengeByIdFromDB(challengeId),
      getAllChallengeResultsFromDB(challengeId),
    ]);

    // Populate category only after getting challenge
    const challenge = await challengeDoc.populate("category");
    const unit = challenge?.category?.unit;

    // Sort and assign ranks
    const sortedResults = sortResultsByUnit(results, unit);
    await assignRanksAndPoints(sortedResults);

    // Emit updated ranking
    const io = getIO();
    const challengeRanking = await getChallengeRanking(challengeId);

    io.to(`challengeRanking_${challengeId}`).emit(
      "challengeRankingUpdated",
      challengeRanking
    );
  } catch (error) {
    console.error("❌ Error in recalculateChallengeRanking:", error);
  }
};
