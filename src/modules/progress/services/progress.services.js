import {
  findProgressByUser,
  saveProgress,
} from "../../../repositories/progress/progress.repository.js";
import { responseMessages } from "../responses/progress.responses.js";
import {
  getExerciseRankAndScore,
  getFinalRank,
  getNewFinalRank,
  getNewScoreByRank,
  getScoreByRank,
} from "../utils/progress.utils.js";

/**
 *  Adds a new input for an existing exercise in the user's progress.
 *  @param {Object} user - The user object containing user details.
 *   @param {Object} exerciseData - The data for the exercise input.
 *   @param {string} exerciseData.name - The name of the exercise.
 *   @param {string} exerciseData.input - The input value for the exercise.
 *   @returns {Promise<Object>} - Returns the updated progress document with the new input added to the exercise.
 *   @throws {Error} - Throws an error if the progress document or exercise is not found.
 *   @description This function handles the addition of a new input for an existing exercise in the user's progress.
 *  It finds the user's progress document, locates the target exercise,
 *  adds the new input to the exercise's history, recomputes the rank and score for the exercise,
 *   sorts the history, and updates the global average score and rank.
 */
export const addExerciseInput = async (
  user,
  { category: categoryName, exercise: exerciseName, input }
) => {
  // Step 1: Find the user's progress document
  let progress = await findProgressByUser(user._id);

  // step 2: /Find the target category
  const category = progress.categories.find((cat) => cat.name === categoryName);
  // Step 3: Find the target exercise
  const exercise = category.exercises.find((ex) => ex.name === exerciseName);

  // Step 4: Add the new input to the exercise's history
  const timestamp = new Date(); // Use UTC if needed

  exercise.history.unshift({
    input: input,
    recordedAt: timestamp,
  });

  // // Step 5: Recompute rank and score for the exercise
  const { rank, score } = getExerciseRankAndScore({
    exercise: exerciseName,
    category: categoryName,
    input: input,
    gender: user.gender,
  });

  exercise.rank = rank;
  exercise.score = score;

  // step 6: Recompute the category's score and rank
  const scores = [];

  category.exercises.map((exercise) => {
    if (exercise.rank) {
      scores.push(exercise.score);
    }
  });
  if (scores.length > 0) {
    const totalScore = scores.reduce((acc, curr) => acc + curr, 0);
    category.score = totalScore / scores.length;
    category.rank = getFinalRank(category.score);
  }

  // step 7: Recompute the user's global score and rank
  const categoryScores = [];
  progress.categories.map((cat) => {
    if (cat.rank) {
      categoryScores.push(cat.score);
    }
  });
  if (categoryScores.length > 0) {
    const totalGlobalScore = categoryScores.reduce(
      (acc, curr) => acc + curr,
      0
    );
    progress.score = totalGlobalScore / categoryScores.length;
    progress.rank = getFinalRank(progress.score);
  }

  // Step 8: Sort the history for the exercise (newest first)
  exercise.history.sort(
    (a, b) => new Date(b.recordedAt) - new Date(a.recordedAt)
  );

  return saveProgress(progress);
};

/**
 * Retrieves the user's progress data.
 * @param {Object} user - The user object containing user details.
 * @returns {Promise<Object>} - Returns the user's progress document.
 * @throws {Error} - Throws an error if the progress document is not found.
 * @description This function fetches the user's progress data from the database.
 * It checks if the progress document exists, sorts the exercises by rank and score,
 * and returns the progress data.
 */
export const getMyProgress = async (user) => {
  const progress = await findProgressByUser(user._id);

  if (!progress) {
    const error = new Error(responseMessages.fail.NO_PROGRESS_FOUND);
    error.status = 404;
    throw error;
  }

  progress.categories.forEach((category) => {
    category.exercises.sort((a, b) => {
      const rankA = parseFloat(a.rank || "0");
      const rankB = parseFloat(b.rank || "0");

      if (rankA === rankB) {
        const scoreA = parseFloat(a.score || "0");
        const scoreB = parseFloat(b.score || "0");
        return scoreB - scoreA; // higher score first
      }

      return rankB - rankA; // higher rank first
    });
  });

  return progress;
};


export const transformProgressForFrontend = (progressDoc) => {
  // 1. Convert Mongoose document to a plain JS object if it isn't already
  // (Crucial because Mongoose docs are protected/immutable)
  const progress = progressDoc.toObject ? progressDoc.toObject() : progressDoc;

  let globalScoreSum = 0;
  let activeCategories = 0;

  // 2. Loop through Categories
  progress.categories = progress.categories.map((category) => {
    let categoryScoreSum = 0;
    let activeExercises = 0;

    // 3. Loop through Exercises
    category.exercises = category.exercises.map((exercise) => {
      // If the exercise has a rank string (e.g., "RX"), calculate the NEW score
      if (exercise.rank && exercise.rank !== "Unranked") {

        // OVERWRITE the old database score with the new logic
        exercise.score = getNewScoreByRank(exercise.rank);

        categoryScoreSum += exercise.score;
        activeExercises++;
      }
      return exercise;
    });

    // 4. Recalculate Category Average
    if (activeExercises > 0) {
      category.score = parseFloat((categoryScoreSum / activeExercises).toFixed(2));
      category.rank = getNewFinalRank(category.score);

      globalScoreSum += category.score;
      activeCategories++;
    } else {
      category.score = 0;
      category.rank = "Unranked";
    }

    return category;
  });

  // 5. Recalculate Global Average
  if (activeCategories > 0) {
    progress.score = parseFloat((globalScoreSum / activeCategories).toFixed(2));
    progress.rank = getNewFinalRank(progress.score);
  } else {
    progress.score = 0;
    progress.rank = "Unranked";
  }

  return progress;
};