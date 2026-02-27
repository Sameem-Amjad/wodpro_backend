import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import {
  validate,
  validateFilePresence,
} from "../../../middlewares/validation.middleware.js";
import { addCategoryValidator } from "../validators/addCategory.validator.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import {
  handleAddNewCategory,
  handleChallengeResponse,
  handleCreateChallenge,
  handleEditCateogry,
  handleGetChallengeCategories,
  handleGetChallengeRanking,
  handleGetMyChallenges,
  handleGetMyInvitedChallenges,
  handleSavePaymentDetails,
  handleSaveResults,
  handleUpdateChallenge,
  handleUpdateChallengeResult,
} from "../controllers/challenges.controller.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { createChallengeValidator } from "../validators/createChallenge.validator.js";
import { uploadInterceptor } from "../../../utils/s3/index.js";
import { UPLOAD_PATHS } from "../../../utils/s3/uploadPaths.config.js";
import { savePaymentDetailsValidator } from "../validators/savePaymentDetailsValidator.js";
import { respondValidator } from "../validators/respond.validator.js";
import { saveResultValidator } from "../validators/saveResult.validator.js";
import updateResultValidator from "../validators/updateResult.validator.js";
import { updateChallengeValidator } from "../validators/updateChallenge.validator.js";
import { editCategoryValidator } from "../validators/editCategory.validator.js";
import { auth } from "google-auth-library";

const router = express.Router();

router.post(
  Paths.Challenges.AddNewCategory,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(addCategoryValidator),
  asyncHandler(handleAddNewCategory)
);

router.get(
  Paths.Challenges.GetAllCategories,
  asyncHandler(authenticate),
  asyncHandler(handleGetChallengeCategories)
);

router.post(
  Paths.Challenges.Index,
  asyncHandler(authenticate),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.CHALLENGE_BANNER_PICTURE,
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
  validate(createChallengeValidator),
  asyncHandler(handleCreateChallenge("User"))
);

router.patch(
  `${Paths.Challenges.Index}:challengeId`,
  asyncHandler(authenticate),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.CHALLENGE_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  validate(updateChallengeValidator),
  asyncHandler(handleUpdateChallenge("User"))
);

router.post(
  `/admin${Paths.Challenges.Index}`,
  asyncHandler(authenticate),
  asyncHandler(authorize("superAdmin")),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.CHALLENGE_BANNER_PICTURE,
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
  validate(createChallengeValidator),
  asyncHandler(handleCreateChallenge("Admin"))
);

router.post(
  Paths.Challenges.SavePaymentDetails,
  asyncHandler(authenticate),
  validate(savePaymentDetailsValidator),
  asyncHandler(handleSavePaymentDetails)
);

router.get(
  Paths.Challenges.MyInvitedChallenges,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyInvitedChallenges)
);

router.get(
  Paths.Challenges.MyChallenges,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyChallenges)
);

router.post(
  `${Paths.Challenges.Index}:challengeId${Paths.Challenges.Respond}`,
  asyncHandler(authenticate),
  validate(respondValidator),
  asyncHandler(handleChallengeResponse)
);

router.post(
  Paths.Challenges.SaveResults,
  asyncHandler(authenticate),
  validate(saveResultValidator),
  asyncHandler(handleSaveResults)
);

router.post(
  `${Paths.Challenges.updateResult}/:resultId`,
  asyncHandler(authenticate),
  validate(updateResultValidator),
  asyncHandler(handleUpdateChallengeResult)
);

router.get(
  `${Paths.Challenges.Ranking}/:challengeId`,
  asyncHandler(authenticate),
  asyncHandler(handleGetChallengeRanking)
);

router.post(
  `${Paths.Challenges.editCategory}`,
  asyncHandler(authenticate),
  validate(editCategoryValidator),
  authorize('superAdmin'),
  asyncHandler(handleEditCateogry)



)

export default router;
