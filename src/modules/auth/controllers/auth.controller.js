import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import {
  sendEmailVerificationOTP,
  sendForgetPasswordOtp,
  verifyEmailOTP,
} from "../services/email.service.js";
import {
  appleAuth,
  forgotPassword,
  googleAuth,
  loginUser,
  registerUser,
  refreshUserToken, // Add this import
} from "../services/index.js";
import { responseMessages } from "../responses/responseMessages.js";
import status from "http-status";
import { findUserByEmail } from "../../../repositories/user/user.repository.js";

/*
 * Handle Google authentication.
 */
export const googleAuthenticate = async (req, res) => {
  try {
    const { idToken } = req.body;
    const user = await googleAuth(idToken);
    return ResponseHandler.success(
      res,
      user,
      responseMessages.success.USER_LOGGED_IN,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
/*
 * Handle Apple authentication.
 */
export const appleAuthenticate = async (req, res) => {
  try {
    const { idToken } = req.body;
    const user = await appleAuth(idToken);
    return ResponseHandler.success(
      res,
      user || {},
      responseMessages.success.USER_LOGGED_IN,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/*
 * Handle user registration.
 */
export const signup = async (req, res) => {
  try {
    const { email, password, verificationToken } = req.body;
    const result = await registerUser(email, password, verificationToken);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_REGISTERED,
      status.CREATED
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
 * Handle user login.
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.USER_LOGGED_IN,
      status.OK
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
 * Handle sending email verification OTP.
 */
export const handleSendEmailVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const { newAccount = false } = req.query;

    if (newAccount) {
      const existingUser = await findUserByEmail(email);

      if (existingUser) {
        const error = new Error(responseMessages.fail.DUPLICATE_EMAIL);
        error.status = status.CONFLICT;
        throw error;
      }
    }

    const result = await sendEmailVerificationOTP(email);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.OTP_SENT_EMAIL,
      status.OK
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
 * Handle verifying email OTP.
 */
export const handleVerifyEmailOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const result = await verifyEmailOTP(email, otp);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.OTP_VERIFIED,
      status.OK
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
 * Handle sending forgot password OTP.
 */
export const handleSendForgetPasswordOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const result = await sendForgetPasswordOtp(email);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.OTP_SENT_EMAIL,
      status.OK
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
 * Handle resetting password.
 */
export const handleForgotPassword = async (req, res) => {
  try {
    const { email, password, verificationToken } = req.body;
    await forgotPassword(email, password, verificationToken);

    return ResponseHandler.success(
      res,
      {},
      responseMessages.success.PASSWORD_RESET_SUCCESS,
      status.OK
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
 * Handle token refresh.
 */
export const handleRefreshToken = async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.NO_TOKEN_PROVIDED,
        status.UNAUTHORIZED
      );
    }

    const result = await refreshUserToken(token);

    return ResponseHandler.success(
      res,
      { token: result.token, wasExpired: result.wasExpired },
      responseMessages.success.TOKEN_REFRESHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
