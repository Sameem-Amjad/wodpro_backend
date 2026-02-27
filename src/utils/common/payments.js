import { COUPON_APPLICABLE_TO, COUPON_TYPES } from "../../constants/enums.js";
import { responseMessages } from "../../modules/payment/responses/participation.responses.js";
import { getAllCouponsFromDB } from "../../repositories/coupon/coupon.repository.js";

// helpers/discounts.js
export const applyReferralDiscount = (price) => price - price * 0.1;

export const calculateCouponDiscount = async (coupon, price) => {
  const allCoupons = await getAllCouponsFromDB();
  const foundCoupon = allCoupons.find((c) => c.code === coupon);

  if (!foundCoupon) {
    return {
      isValid: false,
      message: responseMessages.fail.INVALID_COUPON,
      discountedPrice: price,
    };
  }

  if (!foundCoupon.isActive) {
    return {
      isValid: false,
      message: responseMessages.fail.INACTIVE_COUPON,
      discountedPrice: price,
    };
  }

  if (
    typeof foundCoupon.maxRedemptions === "number" &&
    foundCoupon.redemptionCount >= foundCoupon.maxRedemptions
  ) {
    return {
      isValid: false,
      message: responseMessages.fail.REDEMPTION_LIMIT_EXCEEDED,
      discountedPrice: price,
    };
  }

  if (foundCoupon.validUntil && foundCoupon.validUntil < Date.now()) {
    return {
      isValid: false,
      message: responseMessages.fail.EXPIRED_COUPON,
      discountedPrice: price,
    };
  }

  if (!foundCoupon.applicableTo.includes(COUPON_APPLICABLE_TO[0])) {
    return {
      isValid: false,
      message: responseMessages.fail.INVALID_COUPON_APPLICABLE,
      discountedPrice: price,
    };
  }

  let discountedPrice;
  if (foundCoupon.type === COUPON_TYPES[0]) {
    // percentage
    discountedPrice = price - price * (foundCoupon.value / 100);
  } else {
    // fixed
    discountedPrice = price - foundCoupon.value;
  }

  return {
    isValid: true,
    message: responseMessages.success.COUPON_APPLIED,
    discountedPrice,
  };
};

// helpers/priceAdjustments.js
export const applyDynamicPricing = (basePrice, groupSize, totalUsers) => {
  let adjustment = 0;

  if (totalUsers < 200) {
    adjustment = groupSize >= 4 ? -40 : groupSize === 2 ? -20 : -10;
  } else if (500 <= totalUsers && totalUsers <= 700) {
    adjustment = groupSize >= 4 ? 40 : groupSize === 2 ? 20 : 10;
  } else if (totalUsers > 700) {
    adjustment = groupSize >= 4 ? 60 : groupSize === 2 ? 30 : 16;
  }
  return basePrice + adjustment;
};
