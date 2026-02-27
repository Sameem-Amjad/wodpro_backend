import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/participation.responses.js";
import { createIndividualParticipation } from "../services/participation.services.js";
import { PARTICIPATION_TYPES } from "../../../constants/enums.js";

export const handleIndividualParticipation = async (req, res) => {
  const data = req.body;
  data.userId = req.user.id; // Assuming req.user is set by the authentication middleware
  data.type = PARTICIPATION_TYPES[0];

  try {
    const result = await createIndividualParticipation(data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.CREATED,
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
