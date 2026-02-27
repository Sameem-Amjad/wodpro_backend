import express from "express";
import Paths from "../../constants/Paths.js";
import {
  handleGenerateUploadUrl,
  handleGetListOfWodproCategories,
  handleGetRanking,
  handleGetSeasons,
  handleGetWorkouts,
  handleGetPhases,
  handleGetWorkoutTypes,
  handleGetChallengeCategories,
  handleGetChallengesTitles,
  handleModifyRanking,
  handleGetWorkoutsWithIds
} from "../controllers/common.controller.js";
import { validate, validateQuery } from "../../middlewares/validation.middleware.js";
import { generateUploadUrlValidator } from "../validators/generateUploadUrl.validator.js";
import { asyncHandler } from "../../utils/common/asyncHandler.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { handleGetDashboardAnalytics } from "../../modules/user/controllers/user.controller.js";
import { getRankingsValidator } from "../../modules/ranking/validators/getRankings.validator.js";
import { authorize } from "../../middlewares/authorize.middleware.js";

const router = express.Router();

router.get(Paths.Common.WodproCategories, handleGetListOfWodproCategories);

router.get(Paths.Common.Phases, handleGetPhases);

router.get(Paths.Common.Workouts, handleGetWorkouts);

router.get(Paths.Common.WorkoutsWithId,handleGetWorkoutsWithIds)

router.get(Paths.Common.ChallengeCategories, handleGetChallengeCategories);

router.post(
  Paths.Common.UploadURL,
  validate(generateUploadUrlValidator),
  handleGenerateUploadUrl
);


router.get(
  `/dashboard/analytics/`,
  asyncHandler(authenticate),
  authorize("superAdmin", "admin"),
  asyncHandler(handleGetDashboardAnalytics)
);

router.get(
  Paths.Common.Seasons,
  asyncHandler(handleGetSeasons)
);

router.get(
  Paths.Common.WorkoutTypes,
  asyncHandler(handleGetWorkoutTypes)
)

router.get(`${Paths.Common.Ranking}`,
  validateQuery(getRankingsValidator),
  asyncHandler(handleGetRanking)
);

router.get(
  Paths.Common.GetChallengeTitles,
  asyncHandler(handleGetChallengesTitles)
)

router.post(
  Paths.Common.ModifiyRanking,
  // asyncHandler(authenticate),
  // authorize("superAdmin", "admin" ),
  asyncHandler(handleModifyRanking)
)

export default router;
