import status from "http-status";
import { responseMessages } from "../responses/responseMessages.js";
import { hashPassword } from "../../../utils/common/password.utils.js";
import { createReferral } from "../../../repositories/referral/referral.repository.js";
import { updateUserById } from "../../../repositories/user/userProfile.repository.js";
import * as userAuthRepository from "../../../repositories/user/userAuth.repository.js";
import {
  createUserByAdmin,
  deleteUserByEmail,
  deleteUserById,
  findUserById,
  getUserByEmail,
  getUserByIdFromDB,
  getUsersListFromDB,
  userCounts,
} from "../../../repositories/user/user.repository.js";
import {
  getTeamByParticipation,
  getTeamByIdFromDB,
  getTeamInvitationsFromDB,
  teamCounts,
} from "../../../repositories/team/team.repository.js";
import { createNewParticipationInDB, getActiveUserParticipationFromDB } from "../../../repositories/participation/participation.repository.js";
import { PARTICIPATION_TYPES } from "../../../constants/enums.js";
import { getActiveSeason } from "../../season/services/season.services.js";
import { getRankingFromDB } from "../../../repositories/ranking/ranking.repository.js";
import {
  getMyVideosFromDB,
  getWorkoutSubmissionFromDB,
  getWorkoutSubmissionsFromDB,
} from "../../../repositories/workout/workoutSubmission.repository.js";
import { createProgressForUser, createProgressForUserWithSession, findProgressByUser } from "../../../repositories/progress/progress.repository.js";
import mongoose from "mongoose";
import WorkoutSubmission from "../../../models/workoutSubmission.model.js";
import { findFollow } from "../../../repositories/follow/follow.repository.js";
import { getVideoThumbnailURL } from "../../../utils/common/thumbnail.util.js";
import { createKettleBucks, createKettleBucksWithSession } from "../../../repositories/kettlebucks/kettlebucks.repository.js";
import { getActiveSeasonFromDB } from "../../../repositories/season/season.repository.js";
import { wodpro_categories } from "../../../shared/data/wodproCategories.js";
import { savePaymentDetailsInDB } from "../../../repositories/payment/payment.repository.js";
import { getAllWorkoutsBySeasonId } from "../../../repositories/workout/workout.repository.js";
import { transformProgressForFrontend } from "../../progress/services/progress.services.js";

/**
 * * @description This function is used to set up the user profile.
 * @param {string} userId - The ID of the user whose profile is being set up.
 * @param {object} data - The data to be used for setting up the user profile.
 * @returns {object} - The updated user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const setupUserProfile = async (userId, data) => {
  const user = await updateUserById(userId, {
    ...data,
    isProfileComplete: true,
  });

  if (user) {
    if (data.referredBy) {
      await createReferral(data.referredBy, user.id);
    }
    return true;
  } else {
    const error = new Error(responseMessages.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }
};

/**
 * * @description This function is used to update the user profile.
 * @param {string} userId - The ID of the user whose profile is being updated.
 * @param {object} data - The data to be used for updating the user profile.
 * @returns {object} - The updated user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const updateUserProfile = async (userId, data) => {
  const user = await updateUserById(userId, {
    ...data,
  });

  if (user) {
    return user.getPublicData();
  } else {
    const error = new Error(responseMessages.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }
};

/**
 * * @description This function is used to get the user profile.
 * @param {string} userId - The ID of the user whose profile is being retrieved.
 * @param {object} data - The data to be used for retrieving the user profile.
 * @returns {object} - The user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const getMyProfile = async (user) => {
  const [userData, liveSeason, progress] = await Promise.all([
    user.getPublicData(),
    getActiveSeason(),
    findProgressByUser(user.id)
  ]);

  Object.assign(userData, {
    isSeasonActive: !!liveSeason,
    isParticipated: false,
    isPaymentDone: false,
    team: null,
    progress: progress ? transformProgressForFrontend(progress) : progress,
  });

  if (!liveSeason) return userData;

  const participatedUser = await getActiveUserParticipationFromDB(
    liveSeason.id,
    user.id
  );

  if (!participatedUser) return userData;

  const { type, category, team, payment } = participatedUser;

  Object.assign(userData, {
    isParticipated: true,
    isPaymentDone: !!payment,
    type,
    category,
    team,
  });

  if (PARTICIPATION_TYPES.slice(1).includes(type)) {
    const userTeam = await getTeamByIdFromDB(team);
    Object.assign(userData, {
      category: userTeam.category,
      isFullyPaid: userTeam.isFullyPaid(),
      isTeamCompleted: userTeam.isTeamCompleted(),
    });
  }
  // let teamData = await getTeamByParticipation(
  //   user.id,
  // );
  // if (teamData) {
  //   Object.assign(userData, { teamId: teamData.id });
  // }
  return userData;
};

/**
 * * @description This function is used to update the user password.
 * @param {string} userId - The ID of the user whose password is being updated.
 * @param {string} oldPassword - The old password of the user.
 * @param {string} newPassword - The new password of the user.
 * @returns {boolean} - Returns true if the password is updated successfully.
 * @throws {Error} - Throws an error if the user is not found or if the old password is invalid.
 */
export const updateUserPassword = async (user, oldPassword, newPassword) => {
  if (user.authProvider !== "email") {
    const error = new Error(responseMessages.fail.INVALID_AUTH_PROVIDER);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(oldPassword);

  if (!isPasswordValid) {
    const error = new Error(responseMessages.fail.INVALID_OLD_PASSWORD);
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  const hashedPassword = await hashPassword(newPassword);
  await userAuthRepository.updateUserPassword(user, hashedPassword);

  return true;
};

/**
 * * @description This function is used to delete the user account.
 * @param {string} userId - The ID of the user whose account is being deleted.
 * @returns {boolean} - Returns true if the account is deleted successfully.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const deleteUserAccount = async (user, password) => {
  if (user.authProvider === "email") {
    if (!password) {
      const error = new Error(responseMessages.fail.PASSWORD_REQUIRED);
      error.status = status.BAD_REQUEST;
      throw error;
    }
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      const error = new Error(responseMessages.fail.INVALID_CREDENTIALS);
      error.status = status.UNAUTHORIZED;
      throw error;
    }
  }

  await deleteUserById(user.id);

  return true;
};

export const deleteUserAccountByEmail = async (email) => {
  let user = await deleteUserByEmail(email);
  if (user.deleted === true) return true;
  return false;
};

export const getTeamInvitations = async (email, seasonId) => {
  const teams = await getTeamInvitationsFromDB(email, seasonId);
  return teams;
};

export const getUsersList = async (type) => {
  const users = await getUsersListFromDB(type);
  return users;
};

export const getUserProfile = async ({
  id,
  seasonId,
  wodId,
  phase,
  authorizedUser,
}) => {
  let userDataId = id;
  const user = await getUserByIdFromDB(id).select("-password");
  const participation = await getActiveUserParticipationFromDB(seasonId, id);
  const ranking = await getRankingFromDB({
    user: id,
    season: seasonId,
  });
  let userPhase = null;
  let workouts = [];
  let userRanking = null;
  if (phase && wodId) {
    userPhase = ranking?.phases?.find((p) => p.phase === phase);

    userRanking = userPhase?.workouts.find(
      (w) => w.workout.toString() === wodId
    );

    const submissions = await getWorkoutSubmissionsFromDB({
      season: seasonId,
      user: id,
      workout: wodId,
    }).populate("workout");
    workouts = submissions.map((submission) => ({
      title: submission?.workout?.title,
      number: submission?.workout?.number,
      workoutVideo: submission?.videos?.workout,
      startDate: submission?.workout?.startDate,
      endDate: submission?.workout?.endDate,
      thumbnail: submission?.videos?.workout
        ? getVideoThumbnailURL(submission.videos.workout)
        : null,
    }));
  } else {
    let team = await getTeamByParticipation(
      id
    );
    let submissions = []
    if (team) {
      id = team.id;
      submissions = await getWorkoutSubmissionsFromDB({
        season: seasonId,
        team: id
      }).populate("workout");
    } else {
      submissions = await getWorkoutSubmissionsFromDB({
        season: seasonId,
        user: id
      }).populate("workout");
    }


    workouts = submissions.map((submission) => {
      if (submission?.workout) {
        return {
          title: submission?.workout?.title,
          number: submission?.workout?.number,
          workoutVideo: submission?.videos?.workout,
          startDate: submission?.workout?.startDate,
          endDate: submission?.workout?.endDate,
          thumbnail: submission?.videos?.workout
            ? getVideoThumbnailURL(submission.videos.workout)
            : null,
        };
      }
      return null;
    }).filter(w => w !== null);

    workouts = submissions.map(
      (submission) => {
        if (submission?.workout) {
          return {
            title: submission?.workout?.title,
            number: submission?.workout?.number,
            workoutVideo: submission?.videos?.workout,
            startDate: submission?.workout?.startDate,
            endDate: submission?.workout?.endDate,
          };
        } else {
          return null;
        }
      }).filter(w => w !== null);
  }

  const progress = await findProgressByUser(id);
  const follow = await findFollow({
    follower: authorizedUser,
    followingUser: userDataId,
  });
  const isOtherUserFollowing = await findFollow({
    follower: userDataId,
    followingUser: authorizedUser,
  });

  let captain = null;
  let team = null;
  if (id) {
    team = await getTeamByParticipation(
      id,
    );
    if (team) {
      captain = await findUserById(team.captain);
    }

  }
  return {
    ...user.toObject(),
    category: participation?.category,
    rank: userRanking?.rank || null,
    points: userRanking?.points || null,
    workouts,
    progress,
    isFollowing: !!follow,
    isOtherUserFollowing: !!isOtherUserFollowing,
    captain: captain
      ? { ...captain.getPublicData(), teamId: team.id } : null,
  };
};

export const getMyVideos = async (season, user) => {
  const participation = await getActiveUserParticipationFromDB(season, user);
  if (!participation) {
    const error = new Error(responseMessages.fail.PARTICIPATION_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  const seasonId = new mongoose.Types.ObjectId(season);
  let matchStage = { season: seasonId };
  let rankingMatch = { season: seasonId };

  if (participation.type === "Individual") {
    matchStage.user = new mongoose.Types.ObjectId(user);
    rankingMatch.user = new mongoose.Types.ObjectId(user);
  } else {
    matchStage.team = new mongoose.Types.ObjectId(participation.team);
    rankingMatch.team = new mongoose.Types.ObjectId(participation.team);
  }

  const videos = getMyVideosFromDB(matchStage, rankingMatch, participation);

  return videos;
};


export const getDashboardAnalytics = async (userId) => {
  const userAnalytics = await userCounts();
  const teamsAnalytics = await teamCounts();

  return {
    userAnalytics,
    teamsAnalytics
  };
}

export const addUserByAdmin = async ({ category, firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, isFeePaid }) => {

  let existingUser = await getUserByEmail(email);
  if (existingUser) {
    const error = new Error("User with this email already exists");
    error.status = status.BAD_REQUEST;
    throw error;
  }
  let session = await mongoose.startSession();
  session.startTransaction();
  try {
    let password = "Wodpro#1";
    let hashedPassword = await hashPassword(password);
    let user = await createUserByAdmin({ firstName, lastName, email, gender, dateOfBirth, phoneNumber, country, city, postalCode, boxName, password: hashedPassword, isProfileComplete: true, session });
    let userKettleBucks = await createKettleBucksWithSession(user._id, session);
    let season = await getActiveSeasonFromDB();
    let userProgress = await createProgressForUserWithSession(user._id, session);
    let participation = await createNewParticipationInDB({
      user: user._id,
      season: season._id,
      category,
      type: "Individual",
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
    await session.commitTransaction();
    session.endSession();
    return "user created successfully";
  }
  catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
  //user create with password

  // user particiaption
  //if feepaid then create payment and modify payment in participant
  // 
}

export const getWorkoutsAndRespectiveSubmissions = async (userId, seasonId) => {
  let workouts = await getAllWorkoutsBySeasonId(seasonId);
  let team = await getTeamByParticipation(userId);
  if (team) {
    let submissions = await getWorkoutSubmissionsFromDB({
      season: seasonId,
      team: team.id
    });

    for (let workout of workouts) {
      let submission = submissions.find(s => s.workout.toString() === workout.id.toString());
      if (submission) {
        workout.submission = submission;
      } else {
        workout.submission = null;
      }
    }
  } else {
    let submissions = await getWorkoutSubmissionsFromDB({
      season: seasonId,
      user: userId
    });
    for (let workout of workouts) {
      let submission = submissions.find(s => s.workout.toString() === workout.id.toString());
      if (submission) {
        workout.submission = submission;
      }
      else {
        workout.submission = null;
      }
    }
  }
  let user = await getUserByIdFromDB(userId);
  team ? user.division = team.division : user.division = user.division;
  // if user.divsion is null then workout division should be null and if user.division is not null then workout division should be either null or same as user division or if no division is in workout add that workout as well
  workouts = workouts.filter(w => {
    const hasDivision = Object.prototype.hasOwnProperty.call(w, 'division');

    if (user.division === null) {
      // User has no division → only workouts with null or no division
      return !hasDivision || w.division === null;
    } else {
      // User has a division → workouts must have null, same division, or no division
      return !hasDivision || w.division === null || w.division === user.division;
    }
  });
  return {
    workouts, user: {
      id: user.id,
      division: user.division,
      profilePicture: user.profilePicture,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      city: user.city,
      country: user.country,
      boxName: user.boxName,
      team: team ? team.id : null
    }
  };
}