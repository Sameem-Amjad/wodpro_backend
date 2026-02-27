import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/kettlebucks.responses.js";
import {
  getMyKettleBucks,
  saveSpinPrize,
  getKettleBucksByFilters
} from "../services/kettlebucks.services.js";

export const handleGetKettlebucks = async (req, res) => {
  try {
    // Placeholder for handling GET request for KettleBucks
    const kettleBucksData = await getMyKettleBucks(req.user.id);
    if (!kettleBucksData) {
      const error = new Error(responseMessages.fail.DATA_RETRIEVAL_FAIL);
      error.status = status.NOT_FOUND;
      throw error;
    }

    return ResponseHandler.success(
      res,
      kettleBucksData,
      responseMessages.success.DATA_RETRIEVED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleSaveSpinRoulettePrize = async (req, res) => {
  const user = req.user.id;

  const data = req.body; // Assuming data contains the necessary information for the spin
  const result = await saveSpinPrize(data, user);

  try {
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.DATA_RETRIEVED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.DATA_RETRIEVAL_FAIL,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetKettlebucksByFilters = async (req, res) => {
  try {
    let { season, searchName, page = 1, limit = 10 } = req.body;
    const kettleBucksData = await getKettleBucksByFilters(season, searchName, page, limit);
    return ResponseHandler.success(
      res,
      kettleBucksData,
      responseMessages.success.DATA_RETRIEVED,
      status.OK
    );

  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}