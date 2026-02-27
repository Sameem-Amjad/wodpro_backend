import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { getReferralData } from "../services/referral.services.js";
import { responseMessages } from "../responses/referral.responses.js";

export const handleReferralDataRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getReferralData(userId);

    return ResponseHandler.success(
      res,
      data,
      responseMessages.success.REFERRAL_DATA_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.REFERRAL_DATA_FETCH_FAIL,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
