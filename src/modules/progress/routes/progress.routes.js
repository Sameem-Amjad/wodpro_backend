import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import {
  handleAddExerciseInput,
  handleGetMyProgress,
} from "../controllers/progress.controller.js";
import { addInputValidator } from "../validators/addInput.validator.js";

const router = express.Router();

/**
 * Route to add input for an exercise
 * @route POST /progress/add-exercise-input
 * @access Private
 * @returns {Object} - Returns the added exercise input
 */
router.post(
  Paths.Progress.AddExerciseInput,
  asyncHandler(authenticate),
  validate(addInputValidator),
  asyncHandler(handleAddExerciseInput)
);

/**
 * Route to get user's progress
 * @route GET /progress
 * @access Private
 * @returns {Object} - Returns the user's progress data
 * @description This route retrieves the progress data for the authenticated user.
 */
router.get(
  Paths.Progress.Index,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyProgress)
);

export default router;
