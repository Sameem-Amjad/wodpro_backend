import status from "http-status";
import Referral from "../../models/referral.model.js";
import { commonResponses } from "../../utils/common/responseMessages.js";
import User from "../../models/user.model.js";
import { getPublicUrl } from "../../utils/s3/index.js";

/**
 * * @description This function is used to find all users referred by a specific user.
 * * @param {string} referrerId - The ID of the user who referred others.
 * * @returns {Promise<Array>} - An array of users referred by the specified user.
 * * @throws {Error} - Throws an error if the referral data cannot be retrieved.
 */
export const findUsersReferredBy = async (referrerId) => {
  const referredUsers = await Referral.find({ referrerId }).populate(
    "referredUserId"
  );

  return referredUsers
    .filter((referral) => referral.referredUserId !== null)
    .map((referral) => ({
      ...referral,
      user: referral.referredUserId,
      referredUserId: undefined, // remove the old key
    }));
};

/**
 * * @description This function is used to create a new referral record.
 * * @param {string} referrerId - The ID of the user who is referring someone.
 * * @param {string} referredUserId - The ID of the user being referred.
 * * @returns {Promise<Object>} - The created referral record.
 * * @throws {Error} - Throws an error if the referral already exists.
 */
export const createReferral = async (referrerId, referredUserId) => {
  const existingReferral = await Referral.findOne({
    referrerId,
    referredUserId,
  });

  if (existingReferral) {
    const error = new Error(commonResponses.fail.REFERRAL_ALREADY_EXISTS);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  const referral = await Referral.create({
    referrerId,
    referredUserId,
  });
  return referral;
};

/**
 * * @description This function is used to find authorized user referral data.
 * * @param {string} userId - The ID of the authorized user.
 * * @returns {Promise<Object>} - An object containing referral data for the authorized user.
 * * * @throws {Error} - Throws an error if the referral data cannot be retrieved.
 */
export const getAuthorizedUserReferralData = async (userId) => {
  const [referralData, user] = await Promise.all([
    Referral.find({ referrerId: userId }).populate({
      path: "referredUserId",
      select: "firstName lastName email profilePicture", // Only fetch needed fields
    }),
    User.findById(userId).select("+referralCode"),
  ]);

  const referredUsers = referralData
    .filter((referral) => referral.referredUserId)
    .map((referral) => {
      const { referredUserId: referredUser } = referral;
      return {
        paymentStatus: referral.paymentStatus,
        profilePicture: referredUser?.profilePicture,
        firstName: referredUser.firstName,
        lastName: referredUser.lastName,
        email: referredUser.email,
        userId: referredUser._id,
      };
    });

  const completedInvitesCount = referredUsers.reduce(
    (count, user) => (user.paymentStatus === "completed" ? count + 1 : count),
    0
  );

  return {
    referralCode: user?.referralCode || null,
    referredUsers,
    totalReferredUsers: referredUsers.length,
    isToRedeem: completedInvitesCount >= 5,
  };
};

export const getReferralByUserIdFromDB = async (userId) => {
  const referral = await Referral.findOne({ referredUserId: userId });
  return referral;
};
