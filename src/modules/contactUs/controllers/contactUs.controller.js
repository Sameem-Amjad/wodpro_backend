import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/contactUs.responses.js";
import { saveContactUs } from "../services/contactUs.services.js";

export const handleContactUsRequest = async (req, res) => {
  const data = req.body;

  try {
    const result = await saveContactUs(data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.CONTACT_US_SUCCESS,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.CONTACT_US_FAIL,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
