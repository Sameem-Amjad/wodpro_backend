import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/coupons.responses.js";
import {
  createCouponCode,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
} from "../services/coupons.services.js";

export const handleCreateCoupon = async (req, res) => {
  const { body } = req;

  try {
    const coupon = await createCouponCode(body);
    return ResponseHandler.success(
      res,
      coupon,
      responseMessages.success.COUPON_CREATED,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUpdateCoupon = async (req, res) => {
  const { body } = req;
  const { couponId } = req.params;

  try {
    // Assuming you have a function to update the coupon in the database
    const updatedCoupon = await updateCoupon(couponId, body); // Replace with your actual update function

    if (updatedCoupon === null) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.COUPON_NOT_FOUND,
        status.NOT_FOUND
      );
    }

    return ResponseHandler.success(
      res,
      updatedCoupon,
      responseMessages.success.COUPON_UPDATED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleDeleteCoupon = async (req, res) => {
  const { couponId } = req.params;

  try {
    const deletedCoupon = await deleteCoupon(couponId);

    if (deletedCoupon === null) {
      return ResponseHandler.fail(
        res,
        responseMessages.fail.COUPON_NOT_FOUND,
        status.NOT_FOUND
      );
    }

    return ResponseHandler.success(
      res,
      deletedCoupon,
      responseMessages.success.COUPON_DELETED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetAllCoupons = async (req, res) => {
  try {
    const coupons = await getAllCoupons();

    return ResponseHandler.success(
      res,
      coupons,
      responseMessages.success.COUPONS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
