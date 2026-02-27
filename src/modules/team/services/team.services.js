import status from "http-status";
import {
  createNewTeamInDB,
  getFullTeamDetailsFromDB,
  getTeamByIdFromDB,
  getTeamInvitationsFromDB,
  getTeamNameListFromDB,
} from "../../../repositories/team/team.repository.js";
import { createUserByAdmin, findUserByEmail, getUserByEmail } from "../../../repositories/user/user.repository.js";
import { responseMessages } from "../responses/team.responses.js";
import {
  createNewParticipationInDB,
  getActiveUserParticipationFromDB,
} from "../../../repositories/participation/participation.repository.js";
import { EMAIL_SUBJECTS } from "../../../constants/emailSubjects.js";
import { sendEmail } from "../../../services/email.service.js";
import { teamInvitationEmailTemplate } from "../../../templates/emails/teamInvitationEmail.js";
import { CURRENCY, WEB_APP_URL } from "../../../constants/common.js";
import { createNewGroupChat } from "../../chat/services/chat.services.js";
import { wodpro_categories } from "../../../shared/data/wodproCategories.js";
import { createError } from "../../../utils/common/helpers.js";
import { savePaymentDetailsInDB } from "../../../repositories/payment/payment.repository.js";
import { getWorkoutSubmissionsFromDB } from "../../../repositories/workout/workoutSubmission.repository.js";
import { getRankingFromDB } from "../../../repositories/ranking/ranking.repository.js";
import { findFollow } from "../../../repositories/follow/follow.repository.js";
import { getVideoThumbnailURL } from "../../../utils/common/thumbnail.util.js";
import logger from "../../../logger/index.js";
import { createKettleBucks, createKettleBucksWithSession } from "../../../repositories/kettlebucks/kettlebucks.repository.js";
import { hashPassword } from "../../../utils/common/password.utils.js";
import { getActiveSeasonFromDB } from "../../../repositories/season/season.repository.js";
import { createProgressForUserWithSession } from "../../../repositories/progress/progress.repository.js";
import mongoose from "mongoose";
import User from "../../../models/user.model.js";


export const createNewTeam = async (data) => {
  const { captainEmail, seasonId, captainName } = data;

  // Ensure no duplicate emails in invitations
  const uniqueInvitations = new Set(data.invitations);
  if (uniqueInvitations.size !== data.invitations.length) {
    const error = new Error("Duplicate emails found in invitations");
    error.status = status.BAD_REQUEST;
    throw error;
  }

  // Validate captain's email is not in the invitations list
  if (data.invitations.includes(captainEmail)) {
    const error = new Error(
      responseMessages.fail.CAPTAIN_MAIL_CANNOT_EXIST_IN_INVITATIONS
    );
    error.status = status.BAD_REQUEST;
    throw error;
  }

  // Team name is unique in the season (case-insensitive check)
  const teamNameList = await getTeamNameListFromDB(seasonId);
  if (teamNameList.includes(data.name.toLowerCase())) {
    const error = new Error(responseMessages.fail.TEAM_NAME_ALREADY_EXISTS);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  // Check if captain is already participating in the season
  const captainAlreadyParticipated = await getActiveUserParticipationFromDB(
    seasonId,
    data.captain
  );
  if (captainAlreadyParticipated) {
    const error = new Error(responseMessages.fail.CAPTAIN_ALREADY_PARTICIPATED);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  // Process invitations
  const userInvitations = await Promise.all(
    data.invitations.map(async (email) => {
      const user = await findUserByEmail(email, true);

      if (!user) return { email }; // not registered

      const alreadyParticipated = await getActiveUserParticipationFromDB(
        seasonId,
        user.id
      );

      if (alreadyParticipated) {
        logger.warn(`User already participated, email: ${email}`);
        return {
          email,
          error: responseMessages.fail.USER_ALREADY_PARTICIPATED,
        };
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
      };
    })
  );

  // Throw error if there are invited users already participated
  const conflictedUsers = userInvitations.filter((item) => item?.error);
  if (conflictedUsers.length > 0) {
    const error = new Error(`${conflictedUsers[0].error} , emails: ${conflictedUsers.map((user) => user.email).join(", ")}`);
    error.status = status.BAD_REQUEST;
    throw error;
  }


  // Create the team
  const teamPayload = {
    name: data.name,
    banner: data.banner,
    category: data.category,
    captain: data.captain,
    season: data.seasonId,
    isCaptainPayingFullFee: data.isCaptainPayingFullFee,
    participants: [
      {
        user: data.captain,
        email: captainEmail,
        status: "joined",
        isOwner: true,
        joinedAt: Date.now(),
      },
      ...userInvitations.map((user) => ({
        email: user.email,
        user: user.id || null,
        status: "invited",
        invitedAt: Date.now(),
      })),
    ],
  };

  const team = await createNewTeamInDB(teamPayload);

  const participationPayload = {
    user: data.captain,
    season: seasonId,
    team: team.id,
    type: "TeamOwner",
    payment: null,
  };

  await createNewParticipationInDB(participationPayload);

  // Send invitations
  await Promise.all(
    userInvitations.map((user) =>
      sendEmail(
        user.email,
        EMAIL_SUBJECTS.TEAM_INVITATION,
        teamInvitationEmailTemplate({
          recipientName: user?.firstName || "User",
          teamName: team?.name,
          captainName,
          inviteLink: `${WEB_APP_URL}/invitations/${team?.id}`,
        })
      )
    )
  );

  // Create WOD group chat
  await createNewGroupChat(
    {
      name: team.name,
      isWodGroup: true,
      users: [],
      teamId: team.id,
      groupImage: team?.banner,
    },
    data.captain
  );

  return team;
};

export const joinTeam = async (teamId, seasonId, user) => {
  const { id: userId, email: userEmail } = user;

  // 1. Check if user is already participating
  const userParticipation = await getActiveUserParticipationFromDB(
    seasonId,
    userId
  );
  if (userParticipation) {
    throw Object.assign(
      new Error(responseMessages.fail.USER_ALREADY_PARTICIPATED),
      {
        status: status.BAD_REQUEST,
      }
    );
  }

  // 2. Get team and validate
  const team = await getTeamByIdFromDB(teamId);
  if (!team) {
    throw Object.assign(new Error(responseMessages.fail.INVALID_TEAM_ID), {
      status: status.BAD_REQUEST,
    });
  }

  // 3. Find the participant with invited status
  const participantIndex = team.participants.findIndex(
    (p) => p.email === userEmail && p.status === "invited"
  );
  if (participantIndex === -1) {
    throw Object.assign(new Error(responseMessages.fail.NOT_INVITED_TO_TEAM), {
      status: status.BAD_REQUEST,
    });
  }

  // 4. Determine if captain paid for everyone
  let paymentId = null;
  let paidAt = null;
  if (team.isCaptainPayingFullFee) {
    const captain = team.participants.find((p) => p.isOwner);
    paymentId = captain?.payment || null;
    paidAt = captain?.paidAt || null;
  }

  // 5. Update joining participant
  const participant = team.participants[participantIndex];

  participant.user = userId;
  participant.status = "joined";
  participant.joinedAt = new Date();
  participant.payment = paymentId || null;
  participant.paidAt = paidAt;

  // 6. Remove invitations from other teams (decline them)
  const otherTeams = await getTeamInvitationsFromDB(userEmail, seasonId, true); // return full docs
  const otherTeamUpdatePromises = otherTeams
    .filter((t) => t.id !== team.id)
    .map(async (teamDoc) => {
      const participant = teamDoc.participants.find(
        (p) => p.email === userEmail
      );
      if (participant) {
        participant.status = "declined";
        participant.declinedAt = new Date();
      }
      return teamDoc.save();
    });

  // 7. Save team and update others
  await Promise.all([team.save(), ...otherTeamUpdatePromises]);

  // 8. Create participation
  await createNewParticipationInDB({
    user: userId,
    season: seasonId,
    team: team._id,
    type: "TeamMember",
    payment: paymentId || null,
  });
};

export const getMyTeam = async (user, seasonId) => {
  const team = await getFullTeamDetailsFromDB(seasonId, user.id);

  return team;
};

export const updateTeam = async (teamId, seasonId, user, data) => {
  const userId = user.id;

  // Validate input data
  const team = await getTeamByIdFromDB(teamId);
  if (!team)
    throw createError(
      status.BAD_REQUEST,
      responseMessages.fail.INVALID_TEAM_ID
    );

  // Check if user is the team captain
  if (team.captain.toString() !== userId) {
    throw createError(status.FORBIDDEN, responseMessages.fail.NOT_TEAM_CAPTAIN);
  }

  // Handle name update
  if (data.name && data.name.trim().toLowerCase() !== team.name.toLowerCase()) {
    const existingNames = await getTeamNameListFromDB(seasonId);
    const nameExists = existingNames
      .map((n) => n.toLowerCase())
      .includes(data.name.trim().toLowerCase());

    if (nameExists) {
      throw createError(
        status.BAD_REQUEST,
        responseMessages.fail.TEAM_NAME_ALREADY_EXISTS
      );
    }

    team.name = data.name.trim();
  }

  // Handle banner update
  if (data.banner) {
    team.banner = data.banner;
  }

  // Handle invitations
  const invitations = Array.from(
    new Set(data.invitations?.map((email) => email) || [])
  );
  if (invitations.length > 0) {
    const alreadyInvitedEmails = team.participants
      .filter((p) => p.status === "invited")
      .map((p) => p.email);
    const alreadyJoinedEmails = team.participants
      .filter((p) => p.status === "joined")
      .map((p) => p.email);

    const category = wodpro_categories.find(
      (cat) => cat.label === team.category
    );
    const groupSize = category?.groupSize || 0;

    const currentTeamSize =
      alreadyInvitedEmails.length + alreadyJoinedEmails.length;
    if (currentTeamSize >= groupSize) {
      throw createError(
        status.BAD_REQUEST,
        responseMessages.fail.TEAM_IS_COMPLETED
      );
    }

    const duplicateInvitations = invitations.filter((email) =>
      alreadyInvitedEmails.includes(email)
    );
    if (duplicateInvitations.length > 0) {
      throw createError(
        status.BAD_REQUEST,
        responseMessages.fail.USER_ALREADY_INVITED_TO_TEAM
      );
    }

    const invitationChecks = await Promise.all(
      invitations.map(async (email) => {
        const invitedUser = await findUserByEmail(email, true);
        if (!invitedUser) return { email }; // unregistered user

        const alreadyParticipated = await getActiveUserParticipationFromDB(
          seasonId,
          invitedUser.id
        );
        if (alreadyParticipated) {
          return {
            email,
            error: responseMessages.fail.USER_ALREADY_PARTICIPATED,
          };
        }

        return {
          id: invitedUser.id,
          email: invitedUser.email,
          firstName: invitedUser.firstName,
        };
      })
    );

    const conflictedUser = invitationChecks.find((item) => item?.error);
    if (conflictedUser) {
      throw createError(status.BAD_REQUEST, conflictedUser.error);
    }

    // Recheck after filtering unregistered users
    const totalAfterAdding = currentTeamSize + invitationChecks.length;
    if (totalAfterAdding > groupSize) {
      throw createError(
        status.BAD_REQUEST,
        `can't invite more than ${groupSize - currentTeamSize
        } users to the team`
      );
    }

    // Add invited users to team
    invitationChecks.forEach((user) => {
      team.participants.push({
        email: user.email,
        user: user.id || null,
        status: "invited",
        invitedAt: new Date(),
      });
    });

    // Send invitation emails
    await Promise.all(
      invitationChecks.map((invitedUser) =>
        sendEmail(
          invitedUser.email,
          EMAIL_SUBJECTS.TEAM_INVITATION,
          teamInvitationEmailTemplate({
            recipientName: invitedUser?.firstName || "User",
            teamName: team?.name,
            captainName: `${user.firstName} ${user.lastName || ""}`.trim(),
            inviteLink: `${WEB_APP_URL}/invitations/${team?.id}`,
          })
        )
      )
    );
  }

  await team.save();

  return {};
};

export const removeMember = async (seasonId, user, data) => {
  const { teamId, email } = data;

  const team = await getTeamByIdFromDB(teamId);

  if (!team) {
    const error = new Error(responseMessages.fail.INVALID_TEAM_ID);
    error.status = status.NOT_FOUND;
    throw error;
  }

  if (team.captain.toString() !== user.id) {
    const error = new Error(responseMessages.fail.NOT_TEAM_CAPTAIN);
    error.status = status.FORBIDDEN;
    throw error;
  }

  const participantIndex = team.participants.findIndex(
    (p) => p.email === email && p.status === "invited"
  );

  if (participantIndex === -1) {
    const error = new Error(responseMessages.fail.USER_NOT_IN_TEAM);
    error.status = status.NOT_FOUND;
    throw error;
  }

  const memberToRemove = team.participants[participantIndex];

  // Only allow removal if participant is still invited (not yet joined)
  if (memberToRemove.status !== "invited") {
    const error = new Error(responseMessages.fail.CANNOT_REMOVE_JOINED_MEMBER);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  const alreadyRemovedParticipants = team.participants.filter(
    (p) => p.status === "removed"
  );
  if (alreadyRemovedParticipants.length >= 1 && !data.paymentIntent) {
    const error = new Error(responseMessages.fail.PAYMENT_INTENT_MISSING);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  // Mark participant as removed
  memberToRemove.status = "removed";
  memberToRemove.removedAt = new Date();

  if (alreadyRemovedParticipants.length >= 1) {
    const paymentPayload = {
      user: user.id,
      amount: 20,
      currency: CURRENCY,
      status: "completed",
      type: "Team Member Removal",
      paymentIntent: data.paymentIntent,
    };

    const payment = await savePaymentDetailsInDB(paymentPayload);
    memberToRemove.removalFeePayment = payment._id;
  }

  await team.save();
  return team;
};

export const getTeamProfile = async ({
  teamId,
  seasonId,
  wodId,
  phase,
  authorizedUser,
}) => {
  let team = await getTeamByIdFromDB(teamId).populate({
    path: "participants.user",
    select: "firstName lastName email profilePicture bannerPicture",
  });
  team.participants = team.participants.filter(
    (p) => p.user && p.status === "joined"
  );

  let teamRanking = null;
  let workouts = [];
  if (wodId && phase) {
    const ranking = await getRankingFromDB({
      team: teamId,
      season: seasonId,
    });
    teamRanking = ranking.phases
      .find((p) => p.phase === phase)
      .workouts.find((w) => w.workout.toString() === wodId);

    const submissions = await getWorkoutSubmissionsFromDB({
      season: seasonId,
      team: teamId,
    }).populate("workout");

    workouts = submissions.map((submission) => ({
      title: submission.workout.title,
      number: submission.workout.number,
      workoutVideo: submission.videos?.workout,
      startDate: submission.workout.startDate,
      endDate: submission.workout.endDate,
      thumbnail: submission.videos?.workout
        ? getVideoThumbnailURL(submission.videos.workout)
        : null,
    }));
  }

  const follow = await findFollow({
    follower: authorizedUser,
    followingTeam: teamId,
  });

  return {
    ...team.toObject(),
    rank: teamRanking?.rank || null,
    points: teamRanking?.points || null,
    workouts,
    isFollowing: !!follow,
  };
};

export const addMemberToTeam = async (data) => {
  let { teamId, category, firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode,
    boxName, isFeePaid } = data;
  let session = await mongoose.startSession();
  let existingUser = await getUserByEmail(email);
  if (existingUser) {
    const error = new Error("User with this email already exists");
    error.status = status.BAD_REQUEST;
    throw error;
  }
  try {
    session.startTransaction();
    const team = await getTeamByIdFromDB(teamId);
    if (!team) {
      throw createError(status.BAD_REQUEST, responseMessages.fail.INVALID_TEAM_ID);
    }
    let password = "Wodpro#1";
    let hashedPassword = await hashPassword(password);
    let user = await createUserByAdmin({
      firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, password: hashedPassword, isProfileComplete: true, session
    })
    await createKettleBucksWithSession(user._id, session);
    let season = await getActiveSeasonFromDB();
    let userProgress = await createProgressForUserWithSession(user._id, session);
    let participation = await createNewParticipationInDB({
      user: user._id,
      team: team._id,
      season: season._id,
      // category,
      type: "TeamMember",
      session
    })
    if (isFeePaid) {
      let payment = await savePaymentDetailsInDB({
        user: user._id,
        amount: wodpro_categories.find(c => c.label === category).price,
        currency: "eur",
        status: "completed",
        type: "League Registration",
        paymentIntent: "paid by admin for user",
        session
      })
      participation.payment = payment._id;
      await participation.save({ session });
    }
    team.participants.push({
      user: user._id,
      email: user.email,
      status: "joined",
      isOwner: false,
      joinedAt: Date.now(),
      payment: participation.payment || null,
      paidAt: isFeePaid ? Date.now() : null
    })
    await team.save({ session });
    await session.commitTransaction();
    await session.endSession();
    return "Team Member Added Successfully";
  } catch (error) {
    await session.abortTransaction();
    await session.endSession();
    throw error;
  }
}