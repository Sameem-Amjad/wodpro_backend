import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import {
  validate,
  validateFilePresence,
} from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { createWorkoutValidator } from "../validators/createWorkout.validator.js";
import {
  handleCreateWorkout,
  handleCreateWorkoutSubmission,
  handleDeleteWorkout,
  handleGetAllActiveWorkouts,
  handleGetAllWorkouts,
  handleGetCurrentLiveWorkout,
  handleUpdateWorkout,
  handleUpdateWorkoutSubmission,
  handleActiveWorkoutSubmissionCounts,
  handleGetWorkOutDetail,
  handleCreateWorkoutSubmissionByAdmin
} from "../controllers/workout.controller.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";
import { UPLOAD_PATHS } from "../../../utils/s3/uploadPaths.config.js";
import { uploadInterceptor } from "../../../utils/s3/index.js";
import { updateWorkoutValidator } from "../validators/updateWorkout.validator.js";
import workoutSubmissionValidator, { AdminWorkoutSubmissionValidator, getWorkoutDetailValidator } from "../validators/workoutSubmission.validator.js";
import updateWorkoutSubmissionValidator from "../validators/updateWorkoutSubmission.validator.js";

const router = express.Router();

// Test route to check if the workout route is working
router.get(Paths.Workout.Test, (req, res) => {
  res.status(200).json({ message: "workout route is working" });
});

/**
 * Route to create a new workout.
 * @route POST /workout
 * @middleware authenticate - Ensures the user is authenticated.
 * @middleware authorize - Ensures the user has the 'superAdmin' role.
 * @middleware uploadInterceptor - Handles file uploads for the banner picture.
 * @middleware validateFilePresence - Validates the presence of the 'bannerPicture' file.
 * @middleware AttachActiveSeason - Attaches the active season to the request.
 * @middleware validate - Validates the request body against the createWorkoutValidator schema.
 * @controller handleCreateWorkout - Handles the creation of the workout.
 * @returns {object} - Returns the created workout object on success.
 * @throws {Error} - Throws an error if the workout creation fails.
 */
router.post(
  Paths.Workout.Index,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.WORKOUT_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  validateFilePresence(["bannerPicture"]),
  asyncHandler(AttachActiveSeason),
  validate(createWorkoutValidator),
  asyncHandler(handleCreateWorkout)
);

router.get(
  Paths.Workout.Active,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetAllActiveWorkouts)
);

router.get(
  Paths.Workout.Current,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetCurrentLiveWorkout)
);

router.get(
  Paths.Workout.Index,
  asyncHandler(authenticate),
  authorize("superAdmin", "admin"),
  asyncHandler(handleGetAllWorkouts)
);

router.get(
  `${Paths.Workout.Index}:seasonId`,
  asyncHandler(authenticate),
  asyncHandler(handleGetAllWorkouts)
);

router.patch(
  `${Paths.Workout.Index}:workoutId`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.WORKOUT_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  validate(updateWorkoutValidator),
  asyncHandler(handleUpdateWorkout)
);

router.delete(
  `${Paths.Workout.Index}:workoutId`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  asyncHandler(handleDeleteWorkout)
);

router.post(
  `${Paths.Workout.Submission}/:workoutId`,
  asyncHandler(authenticate),
  validate(workoutSubmissionValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleCreateWorkoutSubmission)
);

router.patch(
  `${Paths.Workout.Submission}/:workoutSubmissionId`,
  asyncHandler(authenticate),
  validate(updateWorkoutSubmissionValidator),
  asyncHandler(handleUpdateWorkoutSubmission)
);

router.get(
  `${Paths.Admin.Base}/activeWorkoutSubmissionCounts`,
  asyncHandler(authenticate),
  authorize("superAdmin", "admin"),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleActiveWorkoutSubmissionCounts)
)

router.post(
  `${Paths.Admin.Base}${Paths.Workout.Submission}`,
  asyncHandler(authenticate),
  authorize("superAdmin", "admin"),
  validate(getWorkoutDetailValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetWorkOutDetail)
)

router.post(
  `${Paths.Admin.Base}${Paths.Workout.Submission}byAdmin`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(AdminWorkoutSubmissionValidator),
  asyncHandler(handleCreateWorkoutSubmissionByAdmin)
)

router.put(
  `${Paths.Admin.Base}${Paths.Workout.Submission}/:workoutSubmissionId`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(updateWorkoutSubmissionValidator),
  asyncHandler(handleUpdateWorkoutSubmission)
);

export default router;
