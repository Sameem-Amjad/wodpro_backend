import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/responseMessages.js";
import {
  deleteUserAccount,
  deleteUserAccountByEmail,
  getDashboardAnalytics,
  getMyProfile,
  getMyVideos,
  getTeamInvitations,
  getUserProfile,
  getUsersList,
  setupUserProfile,
  updateUserPassword,
  updateUserProfile,
  addUserByAdmin,
  getWorkoutsAndRespectiveSubmissions
} from "../services/user.services.js";

/**
 * * Controller to setup user profile
 * * @route POST /api/user/setup-profile
 * * @access Private
 * * @description Get the authenticated user's profile information
 * * @returns {Object} - Response object with user profile data
 * * @throws {Error} - If an error occurs while fetching the profile
 */
export const handleSetupUserProfile = async (req, res) => {
  try {
    const data = req.body;
    data.referredBy = req?.referredBy?.id;
    const userId = req.user.id;
    data.profilePicture = req.files?.profilePicture?.[0].location;

    delete data.referralCode; // Remove referralCode from data if it exists

    const result = await setupUserProfile(userId, data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_PROFILE_SETUP,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * * Controller to get the authenticated user's profile
 * * @route GET /api/user/me
 * * @access Private
 * * @description Get the authenticated user's profile information
 * * @returns {Object} - Response object with user profile data
 * * @throws {Error} - If an error occurs while fetching the profile
 */
export const handleGetMyProfile = async (req, res) => {
  const user = req.user;
  try {
    const userData = await getMyProfile(user);
    return ResponseHandler.success(
      res,
      userData,
      responseMessages.success.USER_PROFILE_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * * Controller to update user profile
 * * @route PATCH /api/user/update
 * * @access Private
 * * @description Update user profile with optional profile and banner pictures
 * * * @returns {Object} - Response object with success message and updated user data
 * * * @throws {Error} - If an error occurs during profile update
 */
export const handleUpdateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const data = {
      ...req.body,
      ...(req.files?.profilePicture?.[0]?.location && {
        profilePicture: req.files.profilePicture[0].location,
      }),
      ...(req.files?.bannerPicture?.[0]?.location && {
        bannerPicture: req.files.bannerPicture[0].location,
      }),
    };
    if (data.isPublic) {
      data.isPublic = data.isPublic === "true";
    }

    const result = await updateUserProfile(userId, data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_PROFILE_UPDATED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * * Controller to update user password
 * * @route PATCH /api/user/update-password
 * * @access Private
 * * @description Update user password
 * * @returns {Object} - Response object with success message
 * * * @throws {Error} - If an error occurs during password update
 */
export const handleUpdateUserPassword = async (req, res) => {
  try {
    const user = req.user;
    const { oldPassword, newPassword } = req.body;

    const result = await updateUserPassword(user, oldPassword, newPassword);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_PASSWORD_UPDATED,
      200
    );
  } catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * * Controller to delete user account
 * * @route DELETE /api/user/me
 * * @access Private
 * * @description Delete user account
 * * @returns {Object} - Response object with success message
 * * * @throws {Error} - If an error occurs during account deletion
 */
export const handleDeleteUserAccount = async (req, res) => {
  try {
    let user = req.user;
    const { password } = req?.body;
    user = await deleteUserAccount(user, password);

    return ResponseHandler.success(
      res,
      user,
      responseMessages.success.USER_ACCOUNT_DELETED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleDeleteUserAccountByEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await deleteUserAccountByEmail(email);

    return ResponseHandler.success(
      res,
      user,
      responseMessages.success.USER_ACCOUNT_DELETED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetTeamInvitations = async (req, res) => {
  try {
    const { email } = req.user;
    const { seasonId } = req.body;

    const teams = await getTeamInvitations(email, seasonId);

    if (!teams) {
      const error = new Error(responseMessages.fail.NO_TEAM_INVITATIONS);
      error.status = status.NOT_FOUND;
      throw error;
    }

    return ResponseHandler.success(
      res,
      teams,
      responseMessages.success.USER_TEAM_INVITATIONS_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetUsersList = async (req, res) => {
  const { type = "all" } = req.query;

  try {
    const users = await getUsersList(type);

    return ResponseHandler.success(
      res,
      users,
      responseMessages.success.USERS_LIST_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetUserProfile = async (req, res) => {
  try {
    const { userId, seasonId, wodId, phase } = req.body;
    const authorizedUser = req.user.id;

    const userProfile = await getUserProfile({
      id: userId,
      seasonId,
      wodId,
      phase,
      authorizedUser,
    });

    if (!userProfile) {
      const error = new Error(responseMessages.fail.USER_NOT_FOUND);
      error.status = status.NOT_FOUND;
      throw error;
    }

    return ResponseHandler.success(
      res,
      userProfile,
      responseMessages.success.USER_PROFILE_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetMyVideos = async (req, res) => {
  try {
    const { seasonId } = req.params;
    const userId = req.user.id;

    const videos = await getMyVideos(seasonId, userId);

    return ResponseHandler.success(
      res,
      videos,
      responseMessages.success.USER_VIDEOS_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};


export const handleGetDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    const analytics = await getDashboardAnalytics(userId);

    return ResponseHandler.success(
      res,
      analytics,
      responseMessages.success.DASHBOARD_ANALYTICS_FETCHED,
      200
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleAddUserByAdmin = async (req, res) => {
  try {
    let { category, firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, isFeePaid } = req.body;
    let result = await addUserByAdmin({ category, firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, isFeePaid });
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_ADDED_SUCCESSFULLY,
      200
    )
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    )
  }
}

export const handleGetWorkoutsAndRespectiveSubmissions = async (req, res) => {
  try {
    let { userId, seasonId } = req.body;
    let result = await getWorkoutsAndRespectiveSubmissions(userId, seasonId);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.WORKOUTS_AND_SUBMISSIONS_FETCHED,
      200
    )
  } catch (error) {
    return ResponseHandler.fail(
      res, error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    )
  }
}