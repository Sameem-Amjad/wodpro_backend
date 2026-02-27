import {
  getActiveUserParticipationFromDB,
  getTotalParticipatedUsersCount,
} from "../../../repositories/participation/participation.repository.js";
import { responseMessages } from "../responses/participation.responses.js";
import {
  getTeamByIdFromDB,
  getTeamByIdWithPopulatedMembersFromDB,
} from "../../../repositories/team/team.repository.js";
import { PARTICIPATION_TYPES } from "../../../constants/enums.js";
import { wodpro_categories } from "../../../shared/data/wodproCategories.js";
import { CURRENCY, SERVICE_FEE } from "../../../constants/common.js";
import { findUserById } from "../../../repositories/user/user.repository.js";
import {
  applyDynamicPricing,
  applyReferralDiscount,
  calculateCouponDiscount,
} from "../../../utils/common/payments.js";
import Stripe from "stripe";
import ENV from "../../../constants/ENV.js";
import { savePaymentDetailsInDB } from "../../../repositories/payment/payment.repository.js";
import { getCouponByCodeFromDB } from "../../../repositories/coupon/coupon.repository.js";
import { getReferralByUserIdFromDB } from "../../../repositories/referral/referral.repository.js";
import { findAlreadyRegisteredEmail } from "../../../repositories/alreadyRegisteredEmail/alreadyRegisteredEmail.repositories.js";

export const getIndividualFee = async ({
  categoryLabel,
  referredBy,
  coupon,
  totalUsers,
}) => {
  const category = wodpro_categories.find((cat) => cat.label === categoryLabel);
  const adjustedAmount = applyDynamicPricing(category.price, 1, totalUsers);

  const referralDiscountedAmount = referredBy
    ? applyReferralDiscount(adjustedAmount)
    : adjustedAmount;

  const couponDiscountedAmount = coupon
    ? await calculateCouponDiscount(coupon, referralDiscountedAmount)
    : undefined;

  return {
    originalAmount: parseFloat(adjustedAmount.toFixed(2)),
    referralDiscountedAmount: parseFloat(referralDiscountedAmount.toFixed(2)),
    couponDiscountedAmount: {
      ...couponDiscountedAmount,
      discountedPrice: parseFloat(
        (couponDiscountedAmount?.discountedPrice || 0).toFixed(2)
      ),
    },
    finalAmount: parseFloat(
      (
        couponDiscountedAmount?.discountedPrice ?? referralDiscountedAmount
      ).toFixed(2)
    ),
    currency: CURRENCY,
  };
};

export const getCaptainFee = async ({
  team,
  referredBy,
  coupon,
  totalUsers,
}) => {
  const category = wodpro_categories.find((cat) => cat.label === team.category);
  const groupSize = category.groupSize;
  const basePrice = applyDynamicPricing(category.price, groupSize, totalUsers);
  const memberBaseShare = basePrice / groupSize;

  let originalAmount, referralDiscountedAmount, couponDiscountedAmount;

  if (team.isCaptainPayingFullFee) {
    const captainFee = referredBy
      ? applyReferralDiscount(memberBaseShare)
      : memberBaseShare;

    const memberFees = team.participants
      .filter((p) => p.isOwner === false && p.status === "joined")
      .map(({ user }) =>
        user?.referredBy
          ? applyReferralDiscount(memberBaseShare)
          : memberBaseShare
      );

    const remainingMembers = groupSize - (memberFees.length + 1);
    const remainingFee = remainingMembers * memberBaseShare;

    originalAmount = basePrice;
    referralDiscountedAmount =
      captainFee + memberFees.reduce((sum, fee) => sum + fee, 0) + remainingFee;

    if (coupon) {
      const couponResult = await calculateCouponDiscount(
        coupon,
        referralDiscountedAmount
      );
      couponDiscountedAmount = {
        ...couponResult,
        discountedPrice: couponResult.discountedPrice,
        message: couponResult.message,
      };
    }
  } else {
    const withServiceFee = memberBaseShare + memberBaseShare * SERVICE_FEE;
    originalAmount = withServiceFee;

    referralDiscountedAmount = referredBy
      ? applyReferralDiscount(withServiceFee)
      : withServiceFee;

    if (coupon) {
      const couponResult = await calculateCouponDiscount(
        coupon,
        referralDiscountedAmount
      );
      couponDiscountedAmount = {
        ...couponResult,
        discountedPrice: couponResult.discountedPrice,
        message: couponResult.message,
      };
    }
  }

  return {
    originalAmount: parseFloat(originalAmount.toFixed(2)),
    referralDiscountedAmount: parseFloat(referralDiscountedAmount.toFixed(2)),
    couponDiscountedAmount: {
      ...couponDiscountedAmount,
      discountedPrice: parseFloat(
        (couponDiscountedAmount?.discountedPrice ?? 0).toFixed(2)
      ),
    },
    finalAmount: parseFloat(
      (
        couponDiscountedAmount?.discountedPrice ?? referralDiscountedAmount
      ).toFixed(2)
    ),
    currency: CURRENCY,
  };
};

export const getTeamMemberFee = async ({
  team,
  referredBy,
  coupon,
  totalUsers,
}) => {
  const category = wodpro_categories.find((cat) => cat.label === team.category);
  const adjustedBasePrice = applyDynamicPricing(
    category.price,
    category.groupSize,
    totalUsers
  );
  const memberBaseShare = adjustedBasePrice / category.groupSize;

  if (team.isCaptainPayingFullFee) {
    if (team.participants.some((p) => p.isOwner && p.payment)) {
      return {
        isFeePaid: true,
        message: responseMessages.success.FEE_ALREADY_PAID,
      };
    }

    return {
      isFeePaid: false,
      message: responseMessages.success.CAPTAIN_HAVE_TO_PAY_FULL_FEE,
    };
  }

  const originalAmount = memberBaseShare + memberBaseShare * SERVICE_FEE;

  const referralDiscountedAmount = referredBy
    ? applyReferralDiscount(originalAmount)
    : originalAmount;

  const couponDiscountedAmount = coupon
    ? await calculateCouponDiscount(coupon, referralDiscountedAmount)
    : undefined;
  return {
    originalAmount: parseFloat(originalAmount.toFixed(2)),
    referralDiscountedAmount: parseFloat(referralDiscountedAmount.toFixed(2)),
    ...(couponDiscountedAmount !== undefined && {
      couponDiscountedAmount: {
        ...couponDiscountedAmount,
        discountedPrice: parseFloat(
          (couponDiscountedAmount.discountedPrice ?? 0).toFixed(2)
        ),
      },
    }),
    finalAmount: parseFloat(
      (
        couponDiscountedAmount?.discountedPrice ?? referralDiscountedAmount
      ).toFixed(2)
    ),
    currency: CURRENCY,
  };
};

export const getPreviousSeasonDiscount = async (categoryLabel, email, individualFee) => {
  const isRegister = await findAlreadyRegisteredEmail(email);
  if (isRegister) {
    const category = wodpro_categories.find((cat) => cat.label === categoryLabel);
    let discountAmount = category.price * 0.20; // Apply 20% discount
    individualFee.finalAmount = individualFee.finalAmount - discountAmount;
    // individualFee["previousSeasonDiscount"] = discountAmount;
    return individualFee;
  }
  return individualFee;
};

/*
 * Function to get the participation fee for the current user based on their participation type.
 * @param {Object} data - Contains seasonId, userId, and optional coupon.
 * @returns {Object} - The participation fee details including original amount, discounts, and final amount.
 */
export const getMyParticipationFee = async (data) => {
  const participation = await getActiveUserParticipationFromDB(
    data.seasonId,
    data.userId
  );
  const totalUsers = await getTotalParticipatedUsersCount(data.seasonId);
  const user = await findUserById(participation?.user, true);
  const referredBy = user?.referredBy;
  const coupon = data.coupon;

  if (participation.type === PARTICIPATION_TYPES[0]) {
    let individualFee = await getIndividualFee({
      categoryLabel: participation.category,
      referredBy,
      coupon,
      totalUsers,
    });
    if (individualFee.finalAmount > 5) {
      individualFee = await getPreviousSeasonDiscount(participation.category, data.userEmail, individualFee);
    }
    return individualFee;
  }

  // If the participation type is team owner
  if (participation.type === PARTICIPATION_TYPES[1]) {
    const team = await getTeamByIdWithPopulatedMembersFromDB(
      participation.team
    );
    const captain = team.participants.find(
      (p) => p.isOwner && p.user.toString() === participation.user.toString()
    );
    if (captain?.payment) {
      return {
        isFeePaid: true,
        message: responseMessages.success.FEE_ALREADY_PAID,
      };
    }
    return getCaptainFee({ team, referredBy, coupon, totalUsers });
  }

  // If the participation type is team member
  if (participation.type === PARTICIPATION_TYPES[2]) {
    const team = await getTeamByIdWithPopulatedMembersFromDB(
      participation.team
    );
    return getTeamMemberFee({ team, referredBy, coupon, totalUsers });
  }
};

export const createPaymentIntent = async (data) => {
  const stripe = Stripe(ENV.Stripe.SecretKeyTest);
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(data.amount * 100), // must be in smallest currency unit
    currency: data.currency || CURRENCY,
    automatic_payment_methods: { enabled: true }, // allows cards, wallets, etc.
  });

  return {
    clientSecret: paymentIntent.client_secret,
    amount: paymentIntent.amount,
    currency: paymentIntent.currency,
    id: paymentIntent.id,
    status: paymentIntent.status,
  };
};

export const savePaymentDetails = async (data) => {
  const paymentPayload = {
    user: data.userId,
    amount: data.amount,
    currency: data.currency || CURRENCY,
    status: "completed",
    type: "League Registration",
    paymentIntent: data.paymentIntent,
  };

  const payment = await savePaymentDetailsInDB(paymentPayload);

  if (data.coupon) {
    const coupon = await getCouponByCodeFromDB(data.coupon);
    if (coupon) {
      coupon.redemptionCount += 1;
      if (coupon.redemptionCount >= coupon.maxRedemptions) {
        coupon.isActive = false;
      }
      coupon.usedBy.push({
        user: data.userId,
        redeemedAt: new Date(),
        appliedOn: "League Registration",
      });
    }

    await coupon.save();
  }

  const referral = await getReferralByUserIdFromDB(data.userId);
  if (referral) {
    referral.paymentStatus = "completed";
    await referral.save();
  }

  const participation = await getActiveUserParticipationFromDB(
    data.seasonId,
    data.userId
  );

  // If the participation type is individual, save the payment reference
  if (participation.type === PARTICIPATION_TYPES[0]) {
    participation.payment = payment._id;
    await participation.save();
  }

  // If the participation type is team member, update the payment reference
  if (participation.type === PARTICIPATION_TYPES[2]) {
    participation.payment = payment._id;
    await participation.save();
    const team = await getTeamByIdFromDB(participation.team);

    team.participants = team.participants.map((participant) => {
      if (participant?.user?.toString() === data.userId) {
        return { ...participant, payment: payment._id, paidAt: new Date() };
      }
      return participant;
    });

    team.save();
  }

  // team owner
  if (participation.type === PARTICIPATION_TYPES[1]) {
    participation.payment = payment._id;
    await participation.save(); // Already updated captain here

    const team = await getTeamByIdFromDB(participation.team);
    const now = new Date();

    const updatedParticipants = await Promise.all(
      team.participants.map(async (participant) => {
        const isOwner = participant.isOwner;
        const isJoined = participant.status === "joined";
        const isCurrentUser =
          participant?.user?.toString() === participation?.user?.toString();

        // Captain paying full for everyone
        if (team.isCaptainPayingFullFee && (isOwner || isJoined)) {
          participant.payment = payment._id;
          participant.paidAt = now;

          // ⚠️ Only update others' participation docs (not the captain again)
          if (!isCurrentUser) {
            const userParticipation = await getActiveUserParticipationFromDB(
              data.seasonId,
              participant?.user?.toString()
            );
            if (userParticipation) {
              userParticipation.payment = payment._id;
              await userParticipation.save();
            }
          }
        }

        // Captain paying only for self
        if (!team.isCaptainPayingFullFee && isOwner && isCurrentUser) {
          participant.payment = payment._id;
          participant.paidAt = now;
        }

        return participant;
      })
    );

    team.participants = updatedParticipants;
    await team.save();
  }

  return payment;
};
