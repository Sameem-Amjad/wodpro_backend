import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { createCouponValidator } from "../validators/createCoupon.validator.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import {
  handleCreateCoupon,
  handleDeleteCoupon,
  handleGetAllCoupons,
  handleUpdateCoupon,
} from "../controllers/coupons.controller.js";
import { updateCouponValidator } from "../validators/updateCoupon.validator.js";

const router = express.Router();

// Test route to check if the coupons route is working
router.get(Paths.Coupons.Test, (req, res) => {
  res.status(200).json({ message: "coupons route is working" });
});

/**
 * Route to create a coupon
 * @route POST /coupons
 * @private route
 * @access Super Admin
 */
router.post(
  Paths.Coupons.Index,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(createCouponValidator),
  asyncHandler(handleCreateCoupon)
);

router.patch(
  `${Paths.Coupons.Index}:couponId`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(updateCouponValidator),
  asyncHandler(handleUpdateCoupon)
);

router.delete(
  `${Paths.Coupons.Index}:couponId`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  asyncHandler(handleDeleteCoupon)
);

router.get(
  Paths.Coupons.Index,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  asyncHandler(handleGetAllCoupons)
);

export default router;
