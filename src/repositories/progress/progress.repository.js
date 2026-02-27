// src/repositories/progress.repository.js
import status from "http-status";
import Progress from "../../models/progress.model.js";
import { PROGRESS_CATEGORIES } from "../../constants/enums.js";

export async function findProgressByUser(userId) {
  return Progress.findOne({ user: userId });
}

export async function createProgressForUser(userId) {
  const categories = Object.entries(PROGRESS_CATEGORIES).map(
    ([categoryName, { unit, exercises }]) => ({
      name: categoryName,
      unit,
      exercises: exercises.map((exerciseName) => ({
        name: exerciseName,
        history: [],
      })),
    })
  );
  const doc = new Progress({ user: userId, categories });
  return doc.save();
}

export const createProgressForUserWithSession = async (userId, session) => {
  const categories = Object.entries(PROGRESS_CATEGORIES).map(
    ([categoryName, { unit, exercises }]) => ({
      name: categoryName,
      unit,
      exercises: exercises.map((exerciseName) => ({
        name: exerciseName,
        history: [],
      })),
    })
  );
  const doc = new Progress({ user: userId, categories });
  return doc.save({ session });
}

/**
 * Pushes a brand‑new exercise to a progress document.
 * Throws if the exercise already exists.
 */
export async function pushExercise(progress, { name, unit, input }) {
  // if (progress.exercises.some((ex) => ex.name === name)) {
  //   const err = new Error(commonResponses.fail.EXERCISE_ALREADY_EXISTS);
  //   err.status = status.CONFLICT;
  //   throw err;
  // }

  progress.exercises.push({
    name,
    unit,
    history: [{ input }],
    score: "0",
    rank: "",
  });

  return progress.save();
}

export async function saveProgress(progress) {
  return progress.save();
}
