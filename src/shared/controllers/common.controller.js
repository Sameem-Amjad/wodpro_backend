import status from "http-status";
import ResponseHandler from "../../utils/common/ResponseHandler.js";
import { wodpro_categories } from "../data/wodproCategories.js";
import { responseMessages } from "../responses/responseMessages.js";
import { generateUploadUrl, getSeasons } from "../services/common.services.js";
import { getRankingsBySeason } from "../../modules/ranking/services/ranking.services.js";
import { getAllWorkoutsFromDB } from "../../repositories/workout/workout.repository.js";
import { SEASON_PHASES, WORKOUT_TYPES } from "../../constants/enums.js";
import { getChallengeCategoriesFromDB, getChallengeTitlesFromDB } from "../../repositories/challenges/challenges.repository.js";
import { modifyRanking } from "../../repositories/ranking/ranking.repository.js";

export const handleGetListOfWodproCategories = (req, res) => {
  wodpro_categories;
  return ResponseHandler.success(
    res,
    wodpro_categories,
    responseMessages.success.CATEGORIES_FETCHED,
    status.OK
  );
};

export const handleGenerateUploadUrl = async (req, res) => {
  try {
    const result = await generateUploadUrl(req.body);

    if (!result) {
      return ResponseHandler.error(
        res,
        responseMessages.error.INTERNAL_SERVER_ERROR,
        status.INTERNAL_SERVER_ERROR
      );
    }

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.UPLOAD_URL_GENERATED,
      status.OK
    );
  } catch (error) {
    console.error("Error generating upload URL:", error);
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetSeasons = async (req, res) => {
  try {
    const seasons = await getSeasons();
    return ResponseHandler.success(
      res,
      seasons,
      responseMessages.success.SEASONS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetRanking = async (req, res) => {
  try {
    const data = req.query;
    const rankingData = await getRankingsBySeason(data);
    return ResponseHandler.success(
      res,
      rankingData,
      responseMessages.success.RANKINGS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
}

export const handleGetWorkouts = async (req, res) => {
  try {
    const workouts = await getAllWorkoutsFromDB();
    const workoutsTitles = workouts.map(workout => workout.title);
    return ResponseHandler.success(
      res,
      workoutsTitles,
      responseMessages.success.WORKOUTS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetPhases = async (req, res) => {
  try {
    let phases = SEASON_PHASES;
    return ResponseHandler.success(
      res,
      phases,
      responseMessages.success.PHASES_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetWorkoutTypes = async (req, res) => {
  try {
    const workoutTypes = WORKOUT_TYPES;
    return ResponseHandler.success(
      res,
      workoutTypes,
      responseMessages.success.WORKOUT_TYPES_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetChallengeCategories = async (req, res) => {
  const challengeCategories = await getChallengeCategoriesFromDB();
  return ResponseHandler.success(
    res,
    challengeCategories,
    responseMessages.success.CHALLENGE_CATEGORIES_FETCHED,
    status.OK
  );
};

export const handleGetChallengesTitles = async (req, res) => {
  const challengeTitles = await getChallengeTitlesFromDB();
  return ResponseHandler.success(
    res,
    challengeTitles,
    responseMessages.success.CHALLENGE_TITLES_FETCHED,
    status.OK
  );
}

export const handleModifyRanking = async (req, res) => {
  const result = await modifyRanking();
  return ResponseHandler.success(
    res,
    result,
    responseMessages.success.RANKINGS_MODIFIED,
    status.OK
  );
}




export const handleGetWorkoutsWithIds = async (req, res) => {
  try {
    const workouts = await getAllWorkoutsFromDB();
    const workoutsWithIds = workouts.map(workout => ({
      _id: workout.id,
      title: workout.title,
    }));
    return ResponseHandler.success(
      res,
      workoutsWithIds,
      responseMessages.success.WORKOUTS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.error(
      res,
      responseMessages.error.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};




