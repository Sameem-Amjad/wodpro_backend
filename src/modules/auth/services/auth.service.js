import status from "http-status";
import { responseMessages } from "../responses/responseMessages.js";
import { hashPassword } from "../../../utils/common/password.utils.js";
import { generateToken, verifyTokenWithExpiration } from "../../../utils/common/jwt.utils.js";
import { verifyAndConsumeVerificationToken } from "./otp.service.js";
import { generateReferralCode } from "../../../utils/common/helpers.js";
import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../../../repositories/user/user.repository.js";
import { updateUserPassword } from "../../../repositories/user/userAuth.repository.js";
import { verifyGoogleToken } from "./googleAuth.service.js";
import { getMyProfile } from "../../user/services/user.services.js";
import { createProgressForUser } from "../../../repositories/progress/progress.repository.js";
import { verifyAppleToken } from "./appleAuth.service.js";
import { createKettleBucks } from "../../../repositories/kettlebucks/kettlebucks.repository.js";
import { findAdminById } from "../../../repositories/admin/adminAuth.repositories.js";

/*
 * Handle user registration.
 * @param {string} email - User's email address.
 * @param {string} password - User's password.
 * @returns {object} - Object containing user details and token.
 * @throws {Error} - If the email is already registered or if there is a server error.
 */
export const registerUser = async (email, password, verificationToken) => {
  await verifyAndConsumeVerificationToken(email, verificationToken);

  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    const error = new Error(responseMessages.fail.DUPLICATE_EMAIL);
    error.status = status.CONFLICT;
    throw error;
  }

  const hashedPassword = await hashPassword(password);
  // const referralCode = generateReferralCode();

  const user = await createUser({
    email,
    password: hashedPassword,
    // referralCode: referralCode,
  });

  const tokenPayload = { id: user?.id, type: "user" };
  const token = generateToken(tokenPayload);

  // user creation post function
  const userId = user?._id ?? user?.id;

  await Promise.all([createProgressForUser(userId), createKettleBucks(userId)]);

  return {
    email: user.email,
    token,
    isProfileComplete: user.isProfileComplete,
  };
};

/**
 * * Handle user login.
 * * @param {string} email - User's email address.
 * * @param {string} password - User's password.
 * * @returns {object} - Object containing user details and token.
 * * @throws {Error} - If the email is not registered or if the password is invalid.
 */
export const loginUser = async (email, password) => {
  const user = await findUserByEmail(email, true);

  if (!user) {
    const error = new Error(responseMessages.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  if (user.authProvider !== "email") {
    const error = new Error(
      responseMessages.fail.INVALID_AUTH_PROVIDER(user.authProvider)
    );
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    const error = new Error(responseMessages.fail.INVALID_PASSWORD);
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  const tokenPayload = { id: user?.id, type: "user" };
  const token = generateToken(tokenPayload);

  const profile = await getMyProfile(user);

  return {
    ...profile,
    token,
    isProfileCompleted: user.isProfileComplete,
  };
};

/**
 * * Handle password reset.
 * * @param {string} email - User's email address.
 * * @param {string} password - New password.
 * * @param {string} verificationToken - Verification token sent to the user's email.
 * * @throws {Error} - If the email is not registered or if the verification token is invalid.
 */
export const forgotPassword = async (email, password, verificationToken) => {
  await verifyAndConsumeVerificationToken(email, verificationToken);

  const user = await findUserByEmail(email, true);

  if (!user) {
    const error = new Error(responseMessages.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  const hashedPassword = await hashPassword(password);
  await updateUserPassword(user, hashedPassword);
};

export const googleAuth = async (idToken) => {
  const googleUser = await verifyGoogleToken(idToken);

  if (!googleUser) {
    const error = new Error(responseMessages.fail.INVALID_GOOGLE_TOKEN);
    error.status = status.UNAUTHORIZED;
    return error;
  }
  // Check if user already exists
  let user = await findUserByEmail(googleUser.email);

  if (!user) {
    // Create new user for Google signup
    const referralCode = generateReferralCode();
    const newUser = await createUser({
      email: googleUser.email,
      firstName: googleUser.given_name,
      lastName: googleUser.family_name,
      authProvider: "google",
      googleId: googleUser.sub,
      referralCode: referralCode,
    });
    user = newUser;
  } else if (user.authProvider !== "google") {
    // User exists but not with Google auth
    const authProvider =
      user.authProvider === "email" ? "Email/Password" : user.authProvider;
    const error = new Error(
      responseMessages.fail.INVALID_AUTH_PROVIDER(authProvider)
    );
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  if (user.deleted) {
    user.deleted = false;
    user.deletedAt = null;
    await user.save();
  }

  const tokenPayload = { id: user?.id, type: "user" };
  const token = generateToken(tokenPayload);

  const profile = await getMyProfile(user);

  // user creation post function
  const userId = user?._id ?? user?.id;
  await Promise.all([createProgressForUser(userId), createKettleBucks(userId)]);

  return {
    ...profile,
    token,
    isProfileCompleted: user.isProfileComplete,
  };
};

export const appleAuth = async (idToken) => {
  const appleUser = await verifyAppleToken(idToken);

  if (!appleUser) {
    const error = new Error(responseMessages.fail.INVALID_APPLE_TOKEN);
    error.status = status.UNAUTHORIZED;
    return error;
  }
  // Check if user already exists
  let user = await findUserByEmail(appleUser.email);

  if (!user) {
    // Create new user for Google signup
    const referralCode = generateReferralCode();
    const newUser = await createUser({
      email: appleUser.email,
      firstName: appleUser?.given_name || appleUser.email.split("@")[0],
      lastName: appleUser.family_name || "",
      authProvider: "apple",
      appleId: appleUser.sub,
      referralCode: referralCode,
    });
    user = newUser;
  } else if (user.authProvider !== "apple") {
    // User exists but not with Google auth
    const authProvider =
      user.authProvider === "email" ? "Email/Password" : user.authProvider;
    const error = new Error(
      responseMessages.fail.INVALID_AUTH_PROVIDER(authProvider)
    );
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  if (user.deleted) {
    user.deleted = false;
    user.deletedAt = null;
    await user.save();
  }

  const tokenPayload = { id: user?.id, type: "user" };
  const token = generateToken(tokenPayload);

  const profile = await getMyProfile(user);

  // user creation post function
  const userId = user?._id ?? user?.id;
  await Promise.all([createProgressForUser(userId), createKettleBucks(userId)]);

  return {
    ...profile,
    token,
    isProfileCompleted: user.isProfileComplete,
  };
};


/**
 * Handle token refresh for both valid and expired tokens
 * @param {string} token - JWT token (can be expired)
 * @returns {object} - Object containing new token and user details
 * @throws {Error} - If token is invalid or user not found
 */
export const refreshUserToken = async (token) => {
  try {
    const { decoded, isExpired } = verifyTokenWithExpiration(token);
    const { id, type } = decoded;

    let user;
    if (type === "user") {
      user = await findUserById(id);
      if (!user) {
        const error = new Error(responseMessages.fail.USER_NOT_FOUND);
        error.status = status.NOT_FOUND;
        throw error;
      }
    } else if (type === "admin") {
      user = await findAdminById(id);
      if (!user) {
        const error = new Error(responseMessages.fail.ADMIN_NOT_FOUND);
        error.status = status.NOT_FOUND;
        throw error;
      }
    } else {
      const error = new Error(responseMessages.fail.INVALID_TOKEN);
      error.status = status.UNAUTHORIZED;
      throw error;
    }

    // Generate new token
    const tokenPayload = { id: user.id || user._id, type };
    const newToken = generateToken(tokenPayload);

    // Get user profile if it's a user
    let userProfile = {};
    if (type === "user") {
      userProfile = await getMyProfile(user);
    } else {
      userProfile = {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    }

    return {
      token: newToken,
      wasExpired: isExpired,
      user: userProfile,
    };

  } catch (error) {
    throw error;
  }
};