import redisClient from "./redisClient.js";

/**
 * Generate a random 4-digit OTP
 * @returns {string} 4-digit OTP
 */
export const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

/**
 * Store OTP with expiry time (5 minutes)
 * @param {string} key - Unique identifier for the OTP
 * @param {string} otp - The generated OTP
 */
export const storeOTP = async (key, otp) => {
  try {
    const existingOTP = await redisClient.get(`otp:${key}`);

    if (existingOTP) {
      await redisClient.del(`otp:${key}`);
    }

    await redisClient.set(`otp:${key}`, otp, {
      EX: 300,
    });

    return true;
  } catch (error) {
    console.error(`Error storing OTP for ${key}:`, error);
    throw new Error("Failed to store OTP");
  }
};

/**
 * Verify OTP and consume it if valid
 * @param {string} key - Unique identifier for the OTP
 * @param {string} providedOTP - The OTP to verify
 * @returns {boolean} - True if verification successful
 * @throws {Error} - If OTP is invalid, expired, or not found
 */
export const verifyAndConsumeOTP = async (key, providedOTP) => {
  try {
    const storedOTP = await redisClient.get(`otp:${key}`);

    if (!storedOTP) {
      throw new Error("OTP not found or expired");
    }

    if (storedOTP !== providedOTP) {
      throw new Error("Invalid OTP");
    }
    await redisClient.del(`otp:${key}`);
    return true;
  } catch (error) {
    console.error(`Error verifying OTP for ${key}:`, error);
    throw error;
  }
};

/**
 * Check if there's a rate limit for sending OTPs to the same recipient
 * @param {string} key - Unique identifier for the recipient
 * @returns {Promise<boolean>} - True if rate limit is reached
 */
export const checkRateLimit = async (key) => {
  try {
    const attempts = await redisClient.get(`rate:${key}`);

    if (attempts && parseInt(attempts) >= 3) {
      return true;
    }

    await redisClient.incr(`rate:${key}`);
    await redisClient.expire(`rate:${key}`, 1800);

    return false;
  } catch (error) {
    console.error(`Error checking rate limit for ${key}:`, error);
    return false;
  }
};
