import bcrypt from "bcrypt";
import crypto from "crypto";

const saltRounds = 10;

/*
 * Hash a password using bcrypt.
 * @param {string} password - The password to hash.
 * @returns {string} The hashed password.
 */
export const hashPassword = async (password) => {
  return await bcrypt.hash(password, saltRounds);
};

/*
 * Compare a plain text password with a hashed password.
 * @param {string} password - The plain text password.
 * @param {string} hashedPassword - The hashed password.
 * @returns {boolean} True if the passwords match, otherwise false.
 */
export const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

/*
 * Generate a random referral code.
 * @returns {string} A random referral code.
 */
export const generateReferralCode = () => {
  const possibleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let referralCode = "";

  for (let i = 0; i < 6; i++) {
    const randomByte = crypto.randomBytes(1)[0];
    referralCode += possibleChars.charAt(randomByte % possibleChars.length);
  }

  return referralCode;
};

export function createError(statusCode, message) {
  const error = new Error(message);
  error.status = statusCode;
  return error;
}
