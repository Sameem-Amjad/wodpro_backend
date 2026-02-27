import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/team.responses.js";
import {
  createNewTeam,
  getMyTeam,
  getTeamProfile,
  joinTeam,
  removeMember,
  updateTeam,
  addMemberToTeam
} from "../services/team.services.js";
import { getTeamNameListFromDB } from "../../../repositories/team/team.repository.js";

export const handleCreateTeam = async (req, res) => {
  const data = req.body;
  data.captain = req.user.id;
  data.captainEmail = req.user.email;
  data.banner = req.files?.bannerPicture?.[0]?.location;
  data.captainName = req.user.firstName + " " + req.user.lastName;

  try {
    const result = await createNewTeam(data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.NEW_TEAM_CREATED,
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

export const handleJoinTeam = async (req, res) => {
  const { teamId } = req.params;
  const user = req.user;
  const seasonId = req.body.seasonId;

  try {
    await joinTeam(teamId, seasonId, user);

    return ResponseHandler.success(
      res,
      {},
      responseMessages.success.JOIN_TEAM_SUCCESS,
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

export const handleGetTeamNameList = async (req, res) => {
  const seasonId = req.body.seasonId;

  try {
    const teamNameList = await getTeamNameListFromDB(seasonId);

    return ResponseHandler.success(
      res,
      teamNameList,
      responseMessages.success.GET_TEAM_NAME_LIST_SUCCESS,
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

export const handleGetMyTeam = async (req, res) => {
  const seasonId = req.body?.seasonId;
  const user = req.user;
  try {
    const userTeam = await getMyTeam(user, seasonId);

    return ResponseHandler.success(
      res,
      userTeam,
      responseMessages.success.GET_MY_TEAM_SUCCESS,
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

export const handleTeamUpdate = async (req, res) => {
  const { teamId } = req.params;
  const data = req.body;
  data.banner = req.files?.bannerPicture?.[0]?.location;
  const user = req.user;
  const seasonId = req.body.seasonId;

  try {
    const result = await updateTeam(teamId, seasonId, user, data);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.TEAM_UPDATED,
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

export const handleRemoveMember = async (req, res) => {
  const user = req.user;
  const seasonId = req.body.seasonId;

  try {
    const team = await removeMember(seasonId, user, req.body);

    return ResponseHandler.success(
      res,
      team,
      responseMessages.success.MEMBER_REMOVED,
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

export const handleGetTeamProfile = async (req, res) => {
  const { teamId, seasonId, wodId, phase } = req.body;
  const authorizedUser = req?.user?.id;

  try {
    const teamProfile = await getTeamProfile({
      teamId,
      seasonId,
      wodId,
      phase,
      authorizedUser,
    });

    return ResponseHandler.success(
      res,
      teamProfile,
      responseMessages.success.GET_TEAM_PROFILE_SUCCESS,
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

export const handleAdminAddMember = async (req, res) => {
  try {
    let { teamId, category, firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, isFeePaid } = req.body;

    // Call the service to add the member
    const newMember = await addMemberToTeam({
      teamId,
      category,
      firstName,
      lastName,
      email,
      gender,
      dateOfBirth,
      phoneNumber,
      country,
      city,
      postalCode,
      boxName,
      isFeePaid
    });

    return ResponseHandler.success(
      res,
      newMember,
      responseMessages.success.MEMBER_ADDED,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
}