import {
  creteCouponCodeInDB,
  deleteCouponInDB,
  getAllCouponsFromDB,
  updateCouponInDB,
} from "../../../repositories/coupon/coupon.repository.js";

export const createCouponCode = async (data) => {
  return await creteCouponCodeInDB(data);
};

export const updateCoupon = async (couponId, data) => {
  const updatedCoupon = await updateCouponInDB(couponId, data);
  return updatedCoupon;
};

export const deleteCoupon = async (couponId) => {
  const deletedCoupon = await deleteCouponInDB(couponId);
  return deletedCoupon;
};

export const getAllCoupons = async () => {
  const coupons = await getAllCouponsFromDB();
  return coupons;
};



