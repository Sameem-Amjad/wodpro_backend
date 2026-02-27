import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/progress.responses.js";
import {
  addExerciseInput,
  getMyProgress,
  transformProgressForFrontend,
} from "../services/progress.services.js";

/**
 *  Controller to handle adding input for an exercise
 *  @param {Object} req - The request object containing user and exercise input data
 *  @param {Object} res - The response object to send back the result
 *  @returns {Object} - Returns the updated progress or an error message
 *  @description This function processes the request to add input for an existing exercise.
 *  It uses the `addExerciseInput` service to update the user's progress with the new input.
 */
export const handleAddExerciseInput = async (req, res) => {
  const { body } = req;
  const user = req.user;

  try {
    // Assuming you have a service function to handle adding exercise input
    let updatedProgress = await addExerciseInput(user, body);
    updatedProgress = transformProgressForFrontend(updatedProgress);

    return ResponseHandler.success(
      res,
      updatedProgress,
      responseMessages.success.EXERCISE_INPUT_ADDED,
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

/**
 * Controller to handle fetching user's progress
 * @param {Object} req - The request object containing user information
 * @param {Object} res - The response object to send back the result
 * @returns {Object} - Returns the user's progress or an error message
 * @description This function processes the request to retrieve the user's progress data.
 * It uses the `getMyProgress` service to fetch the progress details from the database.
 */

export const handleGetMyProgress = async (req, res) => {
  const user = req.user;

  try {
    // Assuming you have a service function to get the user's progress
    let progress = await getMyProgress(user._id);
    progress = transformProgressForFrontend(progress);
    return ResponseHandler.success(
      res,
      progress,
      responseMessages.success.PROGRESS_FETCHED,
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
