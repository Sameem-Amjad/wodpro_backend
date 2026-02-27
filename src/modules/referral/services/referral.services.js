import { getAuthorizedUserReferralData } from "../../../repositories/referral/referral.repository.js";
import { getUserByReferralCode } from "../../../repositories/user/userReferral.repository.js";
import { generateReferralCode } from "../../../utils/common/helpers.js";

/**
 * * @description This function is used to generate a unique referral code.
 * * @returns {string} - The unique referral code.
 */
export const generateUniqueReferralCode = async () => {
  const referralCode = generateReferralCode();
  const existingUser = await getUserByReferralCode(referralCode);
  if (existingUser) {
    return generateUniqueReferralCode();
  }
  return referralCode;
};

export const getReferralData = async (userId) => {
  return getAuthorizedUserReferralData(userId);
};
