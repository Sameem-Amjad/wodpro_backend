import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/workout.responses.js";
import {
  createWorkout,
  createWorkoutSubmission,
  createWorkoutSubmissionByAdmin,
  deleteWorkout,
  getAllWorkouts,
  getCurrentLiveWorkout,
  updateWorkout,
  updateWorkoutSubmission,
  getActiveWorkoutSubmissionCounts,
  getWorkOutDetail
} from "../services/workout.services.js";
import { getWorkoutsFromDB } from "../../../repositories/workout/workout.repository.js";

export const handleCreateWorkout = async (req, res) => {
  const { body } = req;
  body.season = body.seasonId;
  body.bannerPicture = req.files?.bannerPicture?.[0]?.location;

  if (!body.seasonId) {
    return ResponseHandler.fail(
      res,
      responseMessages.fail.No_SEASON_ACTIVE,
      status.BAD_REQUEST
    );
  }

  try {
    const coupon = await createWorkout(body);
    return ResponseHandler.success(
      res,
      coupon,
      responseMessages.success.WORKOUT_CREATED,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetAllWorkouts = async (req, res) => {
  const { seasonId } = req.params;

  try {
    // Assuming you have a service to get all workouts
    const workouts = await getWorkoutsFromDB(seasonId);
    return ResponseHandler.success(
      res,
      workouts,
      responseMessages.success.WORKOUT_RETRIEVED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUpdateWorkout = async (req, res) => {
  const workoutId = req.params.workoutId;
  const { body } = req;
  body.bannerPicture = req.files?.bannerPicture?.[0]?.location;

  try {
    const workout = await updateWorkout(workoutId, body);
    if (!workout) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.WORKOUT_NOT_FOUND,
        status.NOT_FOUND
      );
    }

    return ResponseHandler.success(
      res,
      workout,
      responseMessages.success.WORKOUT_UPDATED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleDeleteWorkout = async (req, res) => {
  const workoutId = req.params.workoutId;

  try {
    const deletedWorkout = await deleteWorkout(workoutId);
    if (!deletedWorkout) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.WORKOUT_NOT_FOUND,
        status.NOT_FOUND
      );
    }

    return ResponseHandler.success(
      res,
      deletedWorkout,
      responseMessages.success.WORKOUT_DELETED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetAllActiveWorkouts = async (req, res) => {
  const seasonId = req.body.seasonId;
  try {
    const workouts = await getAllWorkouts(seasonId);

    return ResponseHandler.success(
      res,
      workouts,
      responseMessages.success.WORKOUT_RETRIEVED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetCurrentLiveWorkout = async (req, res) => {
  const userId = req?.user?._id;
  let userDivision = req?.user?.division;
  const seasonId = req.body.seasonId;
  try {
    const workout = await getCurrentLiveWorkout({ seasonId, userId, userDivision });

    if (!workout) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.NO_LIVE_WORKOUT,
        status.NOT_FOUND
      );
    }

    return ResponseHandler.success(
      res,
      workout,
      responseMessages.success.WORKOUT_RETRIEVED,
      status.OK
    );
  } catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleCreateWorkoutSubmission = async (req, res) => {
  const { body, params, user } = req;
  const workoutId = params.workoutId;

  try {
    const submission = await createWorkoutSubmission(workoutId, user._id, body);

    return ResponseHandler.success(
      res,
      submission,
      responseMessages.success.WORKOUT_SUBMITTED,
      status.CREATED
    );
  } catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUpdateWorkoutSubmission = async (req, res) => {
  const { body, params } = req;
  const workoutSubmissionId = params.workoutSubmissionId;

  try {
    const submission = await updateWorkoutSubmission(workoutSubmissionId, body);

    return ResponseHandler.success(
      res,
      submission,
      responseMessages.success.WORKOUT_SUBMISSION_UPDATED,
      status.OK
    );
  } catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleActiveWorkoutSubmissionCounts = async (req, res) => {
  try {
    let { seasonId } = req.body;
    const result = await getActiveWorkoutSubmissionCounts(seasonId);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.ACTIVE_WORKOUT_SUBMISSION_COUNTS,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}

export const handleGetWorkOutDetail = async (req, res) => {
  try {
    let season = req.body.seasonId;
    let userId = req.body.userId || null;
    let teamId = req.body.teamId || null;
    const result = await getWorkOutDetail(season, userId, teamId);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.WORKOUT_RETRIEVED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}

export const handleCreateWorkoutSubmissionByAdmin = async (req, res) => {
  try {
    let { userId, workoutId, seasonId, userScore, isCompleted, videos } = req.body;
    const result = await createWorkoutSubmissionByAdmin(userId, workoutId, seasonId, userScore, isCompleted, videos);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.WORKOUT_SUBMITTED,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}


export const handleUpdateWorkoutSubmissionByAdmin = async (req, res) => {
  try {
    let { workoutSubmissionId } = req.params;
    let { userScore, isCompleted, videos } = req.body;
    const result = await updateWorkoutSubmission(workoutSubmissionId, { userScore, isCompleted, videos });
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.WORKOUT_SUBMISSION_UPDATED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}