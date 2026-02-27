import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/season.responses.js";
import {
  createNewSeason,
  getActiveSeason,
  getAllSeasons,
  updateSeason,
} from "../services/season.services.js";

export const handleCreateSeason = async (req, res) => {
  const data = req.body;

  try {
    const result = await createNewSeason(data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.NEW_SEASON_CREATED,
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

export const handleGetActiveSeason = async (req, res) => {
  try {
    const result = await getActiveSeason();

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.ACTIVE_SEASON_FOUND,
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

export const handleGetAllSeasons = async (req, res) => {
  try {
    const result = await getAllSeasons();

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.SEASON_LIST_RETRIEVED,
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

export const handleUpdateSeason = async (req, res) => {
  const { body } = req;
  const { id } = req.params;

  try {
    const result = await updateSeason(id, body);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.SEASON_UPDATED,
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
