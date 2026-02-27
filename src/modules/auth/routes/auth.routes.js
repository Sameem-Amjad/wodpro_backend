import express from "express";
import { validate } from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { registerValidator } from "../validators/register.validator.js";
import {
  appleAuthenticate,
  googleAuthenticate,
  handleForgotPassword,
  handleSendEmailVerificationOTP,
  handleSendForgetPasswordOtp,
  handleVerifyEmailOtp,
  login,
  signup,
  handleRefreshToken
} from "../controllers/auth.controller.js";
import { uploadInterceptor } from "../../../utils/s3/index.js";
import { UPLOAD_PATHS } from "../../../utils/s3/uploadPaths.config.js";
import Paths from "../../../constants/Paths.js";
import {
  emailAddressValidator,
  loginWithGoogleValidator,
  verifyEmailOtpValidator,
} from "../validators/primitives.js";
import { loginValidator } from "../validators/login.validator.js";
import { resetPasswordValidator } from "../validators/resetPassword.validator.js";

const router = express.Router();

/**
 * Test route for authentication module
 * @route GET /api/auth/test
 */
router.get(Paths.Auth.Test, async (req, res) => {
  res.status(200).json({ message: "Auth route is working" });
});

/**
 * Route to login with Google
 * @route POST /api/auth/google-authenticate
 * @body { idToken: string }
 * @returns { object } - Response object containing user details and success message
 */
router.post(
  Paths.Auth.GoogleAuthenticate,
  validate(loginWithGoogleValidator),
  asyncHandler(googleAuthenticate)
);

router.post(Paths.Auth.AppleAuthenticate, asyncHandler(appleAuthenticate));

/**
 * Route to send email verification OTP
 * @route POST /api/auth/send-email-verification-otp
 * @body { email: string }
 * @returns { object } - Response object containing email and success message
 */
router.post(
  Paths.Auth.SendEmailOtp,
  validate(emailAddressValidator),
  asyncHandler(handleSendEmailVerificationOTP)
);

/**
 * Route to verify email OTP
 * @route POST /api/auth/verify-email-otp
 * @body { email: string, otp: string }
 * @returns { object } - Response object containing email and success message
 */
router.post(
  Paths.Auth.verifyEmailOtp,
  validate(verifyEmailOtpValidator),
  asyncHandler(handleVerifyEmailOtp)
);

/**
 * User signup route
 * @route POST /api/auth/signup
 * @body { email: string, password: string }
 * @returns { object } - Response object containing user details and success message
 */
router.post(
  Paths.Auth.Signup,
  validate(registerValidator),
  asyncHandler(signup)
);

/**
 * User login route
 * @route POST /api/auth/login
 * @body { email: string, password: string }
 * @returns { object } - Response object containing user details and success message
 */
router.post(Paths.Auth.Login, validate(loginValidator), asyncHandler(login));

/**
 * Route to set forgot password
 * @route POST /api/auth/send-forgot-password-otp
 * @body { email: string }
 * @returns { object } - Response object containing email and success message
 */
router.post(
  Paths.Auth.SendForgetPasswordOtp,
  validate(emailAddressValidator),
  asyncHandler(handleSendForgetPasswordOtp)
);

/**
 * Route to update password after verification
 * @route POST /api/auth/verify-forgot-password-otp
 * @body { email: string, otp: string, verificationToken: string }
 * @returns { object } - Response object containing success message
 */
router.patch(
  Paths.Auth.ForgotPassword,
  validate(resetPasswordValidator),
  asyncHandler(handleForgotPassword)
);

/**
 * Route to refresh JWT token
 * @route POST /api/auth/refresh-token
 * @headers Authorization: Bearer <token>
 * @returns { object } - Response object containing new token and user details
 */
router.post("/refresh-token", asyncHandler(handleRefreshToken));

export default router;
