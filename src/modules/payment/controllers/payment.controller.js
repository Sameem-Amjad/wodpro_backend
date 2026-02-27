import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/participation.responses.js";
import {
  createPaymentIntent,
  getMyParticipationFee,
  savePaymentDetails,
} from "../services/payment.services.js";
import { generateReferralCode } from "../../../utils/common/helpers.js";
import { saveReferralCode } from "../../../repositories/user/user.repository.js";

export const handleGetMyParticipationFee = async (req, res) => {
  const data = req.body;
  data.userId = req.user.id;
  data.coupon = req.query?.coupon?.toUpperCase() || null;
  data.userEmail = req.user.email || null;

  try {
    const result = await getMyParticipationFee(data);

    if (typeof result.isFeePaid === "boolean") {
      return ResponseHandler.success(
        res,
        {},
        result.message || responseMessages.success.FEE_ALREADY_PAID,
        status.OK
      );
    }

    return ResponseHandler.success(
      res,
      result,
      result?.message || responseMessages.success.FEE_FETCHED,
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

export const handleCreatePaymentIntent = async (req, res) => {
  const data = req.body;
  data.userId = req.user.id;

  try {
    const result = await createPaymentIntent(data);
    return ResponseHandler.success(
      res,
      result,
      result?.message || responseMessages.success.PAYMENT_INTENT_CREATED,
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

export const handleSavePaymentDetails = async (req, res) => {
  const data = req.body;
  data.userId = req.user.id;

  try {
    const result = await savePaymentDetails(data);
    if (result.status === "completed") {
      const referralCode = generateReferralCode();
      await saveReferralCode(data.userId, referralCode);
    }
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.PAYMENT_DETAILS_SAVED,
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
