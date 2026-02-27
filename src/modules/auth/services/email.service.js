import { EMAIL_SUBJECTS } from "../../../constants/emailSubjects.js";
import { sendEmail } from "../../../services/email.service.js";
import { verificationEmailEmailTemplate } from "../../../templates/emails/verificationEmail.js";
import {
  generateOTP,
  generateVerificationToken,
  storeOTP,
  storeVerificationToken,
  verifyAndConsumeOTP,
} from "./otp.service.js";
import { forgetPasswordVerificationEmailTemplate } from "../../../templates/emails/forgetPasswordVerificationEmail.js";
import { commonResponses } from "../../../utils/common/responseMessages.js";
import status from "http-status";
import { findUserByEmail } from "../../../repositories/user/user.repository.js";

/**
 * Send email verification OTP
 */
export const sendEmailVerificationOTP = async (email) => {
  // TODO: uncomment rate limiting logic when implemented

  // const isRateLimited = await checkRateLimit(emailKey);
  // if (isRateLimited) {
  //   const error = new Error(responseMessages.fail.TOO_MANY_REQUEST);
  //   error.status = status.TOO_MANY_REQUESTS; // 429
  //   throw error;
  // }

  const otp = generateOTP();
  await Promise.all([
    await storeOTP(email, otp),

    sendEmail(
      email,
      EMAIL_SUBJECTS.VERIFICATION_MAIL_OTP,
      verificationEmailEmailTemplate(otp)
    ),
  ]);

  return { email };
};

/**
 * Verify email OTP
 * @param {string} email - User's email address
 * @param {string} otp - OTP provided by the user
 * @return {Promise<{ email: string }>} - Returns the email if OTP is valid
 * @throws {Error} - Throws an error if OTP is invalid or expired
 */
export const verifyEmailOTP = async (email, otp) => {
  await verifyAndConsumeOTP(email, otp);
  const verificationToken = generateVerificationToken(email);
  await storeVerificationToken(email, verificationToken);
  return { email, verificationToken };
};

export const sendForgetPasswordOtp = async (email) => {
  const user = await findUserByEmail(email, true);

  if (!user) {
    const error = new Error(commonResponses.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND; // 404
    throw error;
  }

  // const isRateLimited = await checkRateLimit(emailKey);
  // if (isRateLimited) {
  //   const error = new Error(responseMessages.fail.TOO_MANY_REQUEST);
  //   error.status = status.TOO_MANY_REQUESTS; // 429
  //   throw error;
  // }

  const otp = generateOTP();
  await Promise.all([
    await storeOTP(email, otp),

    sendEmail(
      email,
      EMAIL_SUBJECTS.FORGET_PASSWORD_VERIFICATION_MAIL_OTP,
      forgetPasswordVerificationEmailTemplate(otp)
    ),
  ]);

  return { email };
};
