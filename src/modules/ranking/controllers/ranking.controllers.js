import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import {
  calculateGrandFinalPoints,
  calculatePlayoffPoints,
  calculateRegularSeasonPoints,
  getRankings,
  getRankingsBySeason,
  updateRanking,
} from "../services/ranking.services.js";
import responseMessages from "../responses/ranking.responses.js";
import { getActiveSeason } from "../../season/services/season.services.js";

export const handleGetAllRankings = async (req, res) => {
  const data = req.body;
  try {
    let { season } = data;
    if (!season) {
      let activeSeason = await getActiveSeason();
      if (activeSeason) {
        data.season = activeSeason._id.toString();
      }
    }
    const rankings = await getRankings(data);

    return ResponseHandler.success(
      res,
      rankings,
      responseMessages.success.RANKING_FETCHED,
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

export const handleUpdateRanking = async (req, res) => {
  const { seasonId } = req.body;

  try {
    const updatedRanking = await updateRanking({ seasonId });

    return ResponseHandler.success(
      res,
      updatedRanking,
      responseMessages.success.RANKING_UPDATED,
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

export const handleCalculateRegularSeasonPoints = async (req, res) => {
  const { seasonId } = req.body;

  try {
    const result = await calculateRegularSeasonPoints({ seasonId });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POINTS_CALCULATED,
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

export const handleCalculatePlayoffPoints = async (req, res) => {
  const { seasonId } = req.body;

  try {
    const result = await calculatePlayoffPoints({ seasonId });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POINTS_CALCULATED,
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

export const handleCalculateGrandFinalPoints = async (req, res) => {
  const { seasonId } = req.body;

  try {
    const result = await calculateGrandFinalPoints({ seasonId });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POINTS_CALCULATED,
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
