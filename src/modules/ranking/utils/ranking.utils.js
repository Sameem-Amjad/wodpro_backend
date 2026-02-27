import { SEASON_PHASES } from "../../../constants/enums.js";
import Ranking from "../../../models/ranking.model.js";
import { getParticipatedUsersCountByCategory } from "../../../repositories/participation/participation.repository.js";
import { getParticipatedTeamCountByCategory } from "../../../repositories/team/team.repository.js";
import { wodpro_categories } from "../../../shared/data/wodproCategories.js";

// Fetch number of participants for each category
const getParticipationsPerCategory = async (seasonId, seasonData) => {
  const categoryLabels = new Set();

  seasonData.forEach((workout) => {
    workout.categories.forEach((category) => {
      categoryLabels.add(category.category);
    });
  });

  const filteredCategories = wodpro_categories.filter((cat) =>
    categoryLabels.has(cat.label)
  );

  const individualCategories = [];
  const teamCategories = [];

  filteredCategories.forEach((category) => {
    if (category.groupSize === 1) {
      individualCategories.push(category.label);
    } else {
      teamCategories.push(category.label);
    }
  });

  const individualCounts = await getParticipatedUsersCountByCategory(
    seasonId,
    individualCategories
  );

  const teamCounts = await getParticipatedTeamCountByCategory(
    seasonId,
    teamCategories
  );
  return {
    ...individualCounts,
    ...teamCounts,
  };
};

// Sort submissions and assign ranks/points
export const assignRanksAndPointsToSubmissions = (
  submissions,
  order = "asc",
  totalParticipants
) => {

  const completed = [];
  const incomplete = [];

  submissions.forEach((submission) => {
    if (submission.isCompleted) {
      completed.push(submission);
    } else {
      incomplete.push(submission);
    }
  });

  const compare = (a, b) => {
    if (a.finalScore === b.finalScore) {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return order === "asc" ? dateA - dateB : dateB - dateA;
    }
    return order === "asc"
      ? a.finalScore - b.finalScore
      : b.finalScore - a.finalScore;
  };

  completed.sort(compare);
  // order = "desc";
  const compareIncomplete = (a, b) => {
    if (a.finalScore === b.finalScore) {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB - dateA;
    }
    return b.finalScore - a.finalScore;
  };
  incomplete.sort(compareIncomplete);
  const rankedCompleted = assignRankAndPoints(completed, totalParticipants, 1);

  let nextStartRank = rankedCompleted.length
    ? rankedCompleted[rankedCompleted.length - 1].rank + 1
    : 1;

  let nextStartPoints = rankedCompleted.length
    ? rankedCompleted[rankedCompleted.length - 1].points - 1
    : totalParticipants - 1;

  const rankedIncomplete = assignRankAndPoints(
    incomplete,
    nextStartPoints,
    nextStartRank
  );

  return [...rankedCompleted, ...rankedIncomplete];
};



export const assignRankAndPoints = (
  submissions,
  totalPoints = 10,
  startingRank = 1
) => {
  // do NOT re-sort here, assume it's already sorted in correct order
  const ranked = submissions;
  let displayRank = startingRank; // compressed rank
  let currentPoints = totalPoints;
  let tieCount = 0; // size of current tie group

  for (let i = 0; i < ranked.length; i++) {
    const current = ranked[i];
    const prev = ranked[i - 1];

    if (i === 0) {
      // first item
      current.rank = displayRank;
      current.points = currentPoints;
      tieCount = 1;
    } else if (current.finalScore === prev.finalScore) {
      // tie group → same rank & points
      current.rank = displayRank;
      current.points = currentPoints;
      tieCount++;
    } else {
      // new group starts
      currentPoints = Math.max(0, currentPoints - tieCount); // drop points equal to size of previous group
      displayRank++; // compressed rank (increments by 1 only)
      current.rank = displayRank;
      current.points = currentPoints;
      tieCount = 1;
    }
  }

  return ranked;
};


// Main function to calculate full ranking

export const calculateRanking = async (seasonId, seasonData) => {
  const participations = await getParticipationsPerCategory(
    seasonId,
    seasonData
  );
  seasonData.forEach((workout) => {
    workout.categories.forEach((category) => {
      const categoryLabel = category.category;
      const totalParticipants = participations[categoryLabel] || 0;
      const type = workout.workout.type;

      if (type === "For Time") {
        const sorted = assignRanksAndPointsToSubmissions(
          category.submissions,
          "asc",
          totalParticipants
        );

        category.submissions = sorted;
      } else if (type === "AMRAP") {
        const sorted = assignRanksAndPointsToSubmissions(
          category.submissions,
          "desc",
          totalParticipants
        );

        category.submissions = sorted;
      }
      else if (type === "EMOM") {
        const sorted = assignRanksAndPointsToSubmissions(
          category.submissions,
          "desc",
          totalParticipants
        );

        category.submissions = sorted;
      }
      else if (type === "WEIGHT") {
        const sorted = assignRanksAndPointsToSubmissions(
          category.submissions,
          "desc",
          totalParticipants
        );

        category.submissions = sorted;
      }
      else if (type === "BOTH") {
        // one submission with two scores one for weight one for time
        const sortByweight = assignRanksAndPointsToSubmissions(
          category.submissions,
          "desc",
          totalParticipants
        );
        const sortByTime = assignRanksAndPointsToSubmissions(
          category.submissions,
          "asc",
          totalParticipants
        );
        const finalSorted = sortByTime.map((submission) => {
          const weightEntry = sortByweight.find((s) => s._id.toString() === submission._id.toString());
          if (weightEntry) {
            return {
              ...submission,
              points: submission.points + weightEntry.points,
            }
          }
          return submission;
        })
        // rank set base on points highest points rank 1 and so on
        const setRanking = finalSorted.sort((a, b) => b.points - a.points);
        let rank = 1;
        let prevPoints = null;
        let tieCount = 0;

        setRanking.forEach((submission) => {
          if (submission.points !== prevPoints) {
            rank += tieCount;
            tieCount = 1;
            prevPoints = submission.points;
          } else {
            tieCount++;
          }
          submission.rank = rank;
        });
        category.submissions = setRanking;
      }
    });
  });
  return seasonData;
};

export const saveRankings = async (rankings, submissionsData) => {
  const userRankings = {};
  const teamRankings = {};

  // Index rankings by user or team ID
  rankings.forEach((ranking) => {
    if (ranking.user) {
      userRankings[ranking.user.toString()] = ranking;
    }
    if (ranking.team) {
      teamRankings[ranking.team.toString()] = ranking;
    }
  });

  // Modify rankings in memory
  submissionsData.forEach((workout) => {
    const phase = workout.workout.phase;
    const workoutId = workout.workout._id.toString();

    workout.categories.forEach((category) => {
      category.submissions.forEach((submission) => {
        const { user, team, rank, points, finalScore, type, isCompleted } = submission;

        const key = user?.toString() || team?.toString();
        const rankingData = user
          ? userRankings[key]
          : team
            ? teamRankings[key]
            : null;

        if (!rankingData) return;

        const phaseData = rankingData.phases.find((ph) => ph.phase === phase);
        if (!phaseData) return;

        const phaseWorkouts = phaseData.workouts;
        const existingWorkout = phaseWorkouts.find(
          (w) => w.workout.toString() === workoutId
        );

        let finalPoints = points;

        if (phaseData.phase === SEASON_PHASES[1]) {
          finalPoints = points * 1.5;
        } else if (phaseData.phase === SEASON_PHASES[2]) {
          finalPoints = points * 2;
        }

        if (existingWorkout) {
          existingWorkout.rank = rank;
          existingWorkout.points = finalPoints;
          existingWorkout.totalScore = finalScore;
          existingWorkout.type = type;
          existingWorkout.isCompleted = isCompleted;
        } else {
          phaseWorkouts.push({
            workout: workoutId,
            rank,
            points: finalPoints,
            totalScore: finalScore,
            type,
            isCompleted
          });
        }

        phaseData.points = phaseWorkouts.reduce(
          (acc, w) => acc + (w.points || 0),
          0
        );
        if (phaseData.phase === SEASON_PHASES[1]) {
          phaseData.points += phaseData.previousPhasePoints;
        }
        if (phaseData.phase === SEASON_PHASES[2]) {
          phaseData.points += phaseData.previousPhasePoints;
        }
      });
    });
  });

  // ✅ Save updated documents by fetching them from DB
  const updatedIds = Object.values(userRankings)
    .concat(Object.values(teamRankings))
    .map((r) => r._id);

  const dbRankings = await Ranking.find({ _id: { $in: updatedIds } });

  for (const dbRanking of dbRankings) {
    const updated =
      userRankings[dbRanking.user?.toString()] ||
      teamRankings[dbRanking.team?.toString()];
    if (!updated) continue;

    dbRanking.phases = updated.phases; // update only what changed
    await dbRanking.save();
  }

  return userRankings;
};
