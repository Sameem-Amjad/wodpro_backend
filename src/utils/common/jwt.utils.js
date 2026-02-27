import jwt from "jsonwebtoken";
import { commonResponses } from "./responseMessages.js";
import ENV from "../../constants/ENV.js";
import status from "http-status";

/*
 * Generate a JWT token for a user.
 * @param {number} userId - The ID of the user.
 * @returns {string} A signed JWT token.
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, ENV.JWT.Secret, { expiresIn: ENV.JWT.ExpiresIn });
};

/*
 * Verify a JWT token.
 * @param {string} token - The JWT token to verify.
 * @returns {object} The decoded token payload.
 * @throws {Error} If the token is invalid.
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, ENV.JWT.Secret);

  } catch (error) {
    error = new Error(commonResponses.fail.INVALID_TOKEN);
    error.status = status.UNAUTHORIZED; // 401 Unauthorized
    throw error;
  }
};

export const decodeToken = (token) => {
  try {
    return jwt.decode(token, { complete: true });
  } catch (error) {
    error = new Error(commonResponses.fail.INVALID_TOKEN);
    error.status = status.UNAUTHORIZED;
    throw error;
  }
};

/*
 * Verify token and handle expiration gracefully
 * @param {string} token - The JWT token to verify.
 * @returns {object} { decoded, isExpired }
 */
export const verifyTokenWithExpiration = (token) => {
  try {
    const decoded = jwt.verify(token, ENV.JWT.Secret);
    return { decoded, isExpired: false };
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const decoded = jwt.decode(token);
      if (!decoded) {
        const err = new Error(commonResponses.fail.INVALID_TOKEN);
        err.status = status.UNAUTHORIZED;
        throw err;
      }
      return { decoded, isExpired: true };
    }
    const err = new Error(commonResponses.fail.INVALID_TOKEN);
    err.status = status.UNAUTHORIZED;
    throw err;
  }
};