import status from "http-status";
import {
  createNewSeasonInDB,
  getActiveSeasonFromDB,
  getAllSeasonsFromDB,
  updateSeasonInDB,
} from "../../../repositories/season/season.repository.js";
import { responseMessages } from "../responses/season.responses.js";

export const createNewSeason = async (data) => {
  const isAlreadyActive = await getActiveSeasonFromDB();

  if (isAlreadyActive && isAlreadyActive.isActive) {
    const error = new Error(responseMessages.fail.SEASON_ALREADY_ACTIVE);
    error.status = status.CONFLICT;
    throw error;
  }

  const season = await createNewSeasonInDB(data);

  return season;
};

export const getActiveSeason = async () => {
  const season = await getActiveSeasonFromDB();

  if (!season) {
    const error = new Error(responseMessages.success.NO_ACTIVE_SEASON);
    error.status = status.NOT_FOUND;
    throw error;
  }

  return season;
};

export const getAllSeasons = async () => {
  const seasons = await getAllSeasonsFromDB();
  return seasons;
};

export const updateSeason = async (id, data) => {
  const activeSeason = await getActiveSeasonFromDB();
  if (activeSeason && activeSeason._id.toString() !== id) {
    const error = new Error(responseMessages.fail.SEASON_ALREADY_ACTIVE);
    error.status = status.CONFLICT;
    throw error;
  }

  const season = await updateSeasonInDB(id, data);
  return season;
};
