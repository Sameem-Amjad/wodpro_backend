import User from "../../models/user.model.js";

/**
 * @description This function is used to find a user by referral code.
 * @param {string} referralCode - The referral code of the user to be found.
 * @return {object} - The user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const getUserByReferralCode = async (referralCode) => {
  const user = await User.findOne({
    referralCode,
  })
    .select("+referralCode")
    .select("+referredBy");

  return user;
};
