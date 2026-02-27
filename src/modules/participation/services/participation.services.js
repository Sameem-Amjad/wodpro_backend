import status from "http-status";
import {
  createNewParticipationInDB,
  getActiveUserParticipationFromDB,
} from "../../../repositories/participation/participation.repository.js";
import { responseMessages } from "../responses/participation.responses.js";

export const createIndividualParticipation = async (data) => {
  const isAlreadyParticipated = await getActiveUserParticipationFromDB(
    data.seasonId,
    data.userId
  );

  if (isAlreadyParticipated) {
    const error = new Error(responseMessages.fail.ALREADY_PARTICIPATED);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  const participationPayload = {
    ...data,
    user: data.userId,
    season: data.seasonId,
  };
  delete participationPayload.userId;
  delete participationPayload.seasonId;

  const participation = await createNewParticipationInDB(participationPayload);

  return participation;
};
