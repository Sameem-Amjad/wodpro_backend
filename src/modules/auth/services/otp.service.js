import status from "http-status";
import getRedisClient from "../../../configs/redis.config.js";
import { responseMessages } from "../responses/responseMessages.js";
import crypto from "crypto";

/**
 * Generate a secure random token
 * @returns {string}
 */
export const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

/**
 * Generate a random 6-digit OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/**
 * Store OTP in Redis with a 5-minute expiry
 * @param {string} key - Unique identifier (e.g. email or phone number)
 * @param {string} otp - OTP to store
 * @returns {Promise<boolean>}
 */
export const storeOTP = async (key, otp) => {
  const redisKey = `otp:${key}`;
  const redis = await getRedisClient();
  try {
    await redis.set(redisKey, otp, { EX: 300 });
    return true;
  } catch (error) {
    throw error;
  }
};

/**
 * Verify OTP and delete if valid
 * @param {string} key - Unique identifier (e.g. email or phone number)
 * @param {string} providedOTP - OTP provided by the user
 * @returns {Promise<boolean>}
 */
export const verifyAndConsumeOTP = async (key, providedOTP) => {
  const redisKey = `otp:${key}`;
  const redis = await getRedisClient();
  try {
    const storedOTP = await redis.get(redisKey);

    let error = null;
    if (!storedOTP) {
      error = new Error(responseMessages.fail.OTP_EXPIRED_OR_NOT_FOUND);
      error.status = status.BAD_REQUEST; // Bad Request
      throw error;
    }
    if (storedOTP !== providedOTP) {
      error = new Error(responseMessages.fail.OTP_INCORRECT);
      error.status = status.BAD_REQUEST; // Bad Request
      throw error;
    }

    await redis.del(redisKey);
    return true;
  } catch (error) {
    throw error;
  }
};

/**
 * Check and apply rate limit for sending OTPs
 * @param {string} key - Unique identifier (e.g. email or phone number)
 * @returns {Promise<boolean>} - Returns true if rate limit is reached
 */
export const checkRateLimit = async (key) => {
  const rateKey = `rate:${key}`;
  const redis = await getRedisClient();
  try {
    const attempts = await redis.incr(rateKey);

    if (attempts === 1) {
      await redis.expire(rateKey, 1800); // 30 minutes
    }

    return attempts > 3;
  } catch (error) {
    return false;
  }
};

/**
 * Store verification token in Redis with a 5-minute expiry
 * @param {string} email - User's email address
 * @param {string} token - Verification token to store
 * @returns {Promise<boolean>}
 */
export const storeVerificationToken = async (email, token) => {
  const redisKey = `verification_token:${email}`;
  const redis = await getRedisClient();
  try {
    await redis.set(redisKey, token, { EX: 3600 }); // 60  minutes
    return true;
  } catch (error) {
    throw error;
  }
};

/**
 * Verify the verification token and delete it if valid
 * @param {string} email - User's email address
 * @param {string} token - Verification token provided by the user
 * @returns {Promise<boolean>}
 */
export const verifyAndConsumeVerificationToken = async (
  email,
  providedToken
) => {
  const redisKey = `verification_token:${email}`;
  const redis = await getRedisClient();
  try {
    const storedToken = await redis.get(redisKey);

    if (!storedToken) {
      const error = new Error(
        responseMessages.fail.RESET_TOKEN_EXPIRED_OR_NOT_FOUND
      );
      error.status = status.BAD_REQUEST;
      throw error;
    }

    if (storedToken !== providedToken) {
      const error = new Error(responseMessages.fail.RESET_TOKEN_INVALID);
      error.status = status.BAD_REQUEST;
      throw error;
    }

    await redis.del(redisKey); // Optional: consume token after success
    return true;
  } catch (error) {
    throw error;
  }
};
