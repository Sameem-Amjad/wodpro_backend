import Coupon from "../../models/coupons.model.js";

export const creteCouponCodeInDB = async (data) => {
  const coupon = await Coupon.create(data);
  return coupon;
};

export const updateCouponInDB = async (couponId, data) => {
  const updatedCoupon = await Coupon.findByIdAndUpdate(
    couponId,
    { $set: data },
    { new: true, runValidators: true }
  );
  return updatedCoupon;
};

export const deleteCouponInDB = async (couponId) => {
  const deletedCoupon = await Coupon.findByIdAndUpdate(couponId, {
    deleted: true,
    deletedAt: new Date(),
  });
  return deletedCoupon;
};

export const getAllCouponsFromDB = async () => {
  const coupons = await Coupon.find();
  return coupons;
};

export const getCouponByCodeFromDB = async (code) => {
  const coupon = await Coupon.findOne({ code, isActive: true, deleted: false });
  return coupon;
};

export const getCouponsThroughFilters = async ({
  page = 1,
  limit = 10,
  type = "",
  Status , 
  product = "",
}) => {
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const filter = {};

  if (type) {
    filter.type = type;
  }
  if (product) {
    filter.applicableTo = product;
  }
  if (Status !== undefined) {
    filter.isActive = Status;
  }

  try {
    const [coupons, totalCoupons] = await Promise.all([
      Coupon.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Coupon.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCoupons / limitNum);

    return {
      coupons,
      pagination: {
        totalCoupons,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
    };
  } catch (dbError) {
    console.error("Database error in getCouponsService:", dbError);
    throw new Error("Failed to fetch coupons from the database.");
  }
};