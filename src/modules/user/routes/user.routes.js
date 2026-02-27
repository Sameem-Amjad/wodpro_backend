import express from "express";
import Paths from "../../../constants/Paths.js";
import {
  handleDeleteUserAccount,
  handleDeleteUserAccountByEmail,
  handleGetDashboardAnalytics,
  handleGetMyProfile,
  handleGetMyVideos,
  handleGetTeamInvitations,
  handleGetUserProfile,
  handleGetUsersList,
  handleSetupUserProfile,
  handleUpdateUserPassword,
  handleUpdateUserProfile,
  handleAddUserByAdmin,
  handleGetWorkoutsAndRespectiveSubmissions
} from "../controllers/user.controller.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import {
  categoryValidate,
  validate,
  validateFilePresence,
  validateReferralCode,
} from "../../../middlewares/validation.middleware.js";
import { AddUserValidator, closedCategoryIndividualValidator, setupProfileValidator } from "../validators/setupProfile.validator.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { uploadInterceptor } from "../../../utils/s3/index.js";
import { UPLOAD_PATHS } from "../../../utils/s3/uploadPaths.config.js";
import { updateProfileValidator } from "../validators/updateProfile.validator.js";
import { changePasswordValidator } from "../validators/changePassword.validator.js";
import { deleteAccountByEmailValidator, deleteAccountValidator } from "../validators/deleteAccount.validator.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";
import { getRankingUserDetails } from "../validators/getRankingUserDetails.validator.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { categoryClosedCheck } from "../../admin/validators/getUsersValidation.validator.js";

const router = express.Router();

/**
 * Test route for authentication module
 * @route GET /api/user/test
 */
router.get(Paths.User.Test, (req, res) => {
  res.status(200).json({ message: "User route is working" });
});

/**
 * Route to setup user profile
 * @route POST /api/user/setup-profile
 * @access Private
 * @description Setup user profile with profile picture and other details
 * @returns {Object} - Response object with success message and user data
 * @throws {Error} - If an error occurs during profile setup
 */
router.post(
  Paths.User.SetupProfile,
  asyncHandler(authenticate),
  uploadInterceptor(
    [
      {
        fieldName: "profilePicture",
        path: UPLOAD_PATHS.USER_PROFILE_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  // validateFilePresence(["profilePicture"]),
  validate(setupProfileValidator),
  validateReferralCode,
  asyncHandler(handleSetupUserProfile)
);

/**
 * Route to get the authenticated user's profile
 * @route GET /api/user/me
 * @access Private
 * @description Get the authenticated user's profile information
 * @returns {Object} - Response object with user profile data
 * @throws {Error} - If an error occurs while fetching the profile
 */
router.get(
  Paths.User.ME,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyProfile)
);

/**
 * Route to update user profile
 * @route PATCH /api/user/update
 * @access Private
 * @description Update user profile with optional profile and banner pictures
 * @returns {Object} - Response object with success message and updated user data
 * @throws {Error} - If an error occurs during profile update
 */
router.patch(
  Paths.User.Update,
  asyncHandler(authenticate),
  uploadInterceptor(
    [
      {
        fieldName: "profilePicture",
        path: UPLOAD_PATHS.USER_PROFILE_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.USER_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 2,
    }
  ),
  validate(updateProfileValidator),
  asyncHandler(handleUpdateUserProfile)
);

/**
 * Route to update user password
 * @route PATCH /api/user/update-password
 * @access Private
 * @description Update user password
 * @returns {Object} - Response object with success message
 * @throws {Error} - If an error occurs during password update
 */
router.patch(
  Paths.User.UpdatePassword,
  asyncHandler(authenticate),
  validate(changePasswordValidator),
  asyncHandler(handleUpdateUserPassword)
);

/**
 * Route to delete user account
 * @route DELETE /api/user/me
 * @access Private
 * @description Delete user account
 * @returns {Object} - Response object with success message
 * @throws {Error} - If an error occurs during account deletion
 */
router.post(
  `${Paths.User.ME}`,
  asyncHandler(authenticate),
  validate(deleteAccountValidator),
  asyncHandler(handleDeleteUserAccount)
);

/**
 * Route to get team invitations
 * @route GET /api/user/invitations
 * @access Private
 * @description Get team invitations for the authenticated user
 * @returns {Object} - Response object with team invitations data
 * @throws {Error} - If an error occurs while fetching invitations
 */
router.get(
  Paths.User.Invitations,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetTeamInvitations)
);

router.get(
  Paths.User.Index,
  asyncHandler(authenticate),
  asyncHandler(handleGetUsersList)
);

router.post(
  Paths.User.RankingDetails,
  asyncHandler(authenticate),
  validate(getRankingUserDetails),
  asyncHandler(handleGetUserProfile)
);

router.get(
  `${Paths.User.MyVideos}/:seasonId`,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyVideos)
);

router.post(
  `${Paths.User.ME}/delete-by-email`,
  validate(deleteAccountByEmailValidator),
  asyncHandler(handleDeleteUserAccountByEmail)
);

router.post(
  `${Paths.Admin.Base}${Paths.User.CreateUserByAdmin}`,
  asyncHandler(authenticate),
  asyncHandler(authorize("superAdmin")),
  // categoryValidate(closedCategoryIndividualValidator),
  validate(AddUserValidator),
  asyncHandler(handleAddUserByAdmin)
)

router.post(
  `${Paths.Admin.Base}${Paths.User.WorkoutsAndSubmissions}`,
  asyncHandler(authenticate),
  asyncHandler(authorize("admin", "superAdmin")),
  asyncHandler(handleGetWorkoutsAndRespectiveSubmissions)
)

export default router;
