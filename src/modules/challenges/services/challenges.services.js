import {
  addNewChallengeCategoryToDB,
  createChallengeInDB,
  getAllChallengesCategoriesFromDB,
  getChallengeByIdFromDB,
  getMyChallengesFromDB,
  getMyInvitedChallengesFromDB,
} from "../../../repositories/challenges/challenges.repository.js";
import { responseMessages } from "../responses/challenges.responses.js";
import status from "http-status";
import { sendEmailToQueue } from "../../../utils/sqs/sendMailtoQueue.js";
import {
  getUsersByIdsFromDB,
  getUsersListFromDB,
} from "../../../repositories/user/user.repository.js";
import { EMAIL_SUBJECTS } from "../../../constants/emailSubjects.js";
import { challengeInvitation } from "../../../templates/emails/challengeInvitation.js";
import { savePaymentDetailsInDB } from "../../../repositories/payment/payment.repository.js";
import {
  getAllChallengeResultsFromDB,
  getChallengeResultByIdsFromDB,
  saveChallengeResultsInDB,
  updateChallengeResultInDB,
} from "../../../repositories/challenges/challengeResult.repository.js";
import { challengeRemoval } from "../../../templates/emails/challengeRemoval.js";
import { saveActivityLog } from "../../kettlebucks/services/kettlebucks.services.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";
import notificationMessages from "../../../constants/message.js";
import { createNotification } from "../../../repositories/notifications/notifications.repositories.js";
import ChallengeCategories from "../../../models/challengeCategories.model.js";

export const addNewCategory = async ({ name, unit }) => {
  let allChallengesCategories = await getAllChallengesCategoriesFromDB();
  const isExist = allChallengesCategories.some(
    (category) => category.name === name.toLowerCase()
  );

  if (isExist) {
    throw new Error(responseMessages.fail.CATEGORY_ALREADY_EXISTS);
  }

  const newCategory = await addNewChallengeCategoryToDB({
    name: name.toLowerCase(),
    unit,
  });

  return newCategory;
};

export const getAllChallengesCategories = async () => {
  const challengesCategories = await getAllChallengesCategoriesFromDB();

  return challengesCategories;
};

export const createChallenge = async (data) => {
  /* ----------------------------------------------------------------
   * 1.  Build initial participants array
   * ---------------------------------------------------------------- */
  const participants = [];

  // Creator is always participant & owner
  if (data.createdByModel === "User") {
    participants.push({
      user: data.createdBy,
      isOwner: true,
      status: "accepted",
      paymentStatus: "pending",
      respondedAt: new Date(),
    });
  }

  // If client sent invited users (user‑created challenge)
  if (Array.isArray(data.participants)) {
    data.participants.forEach((p) => {
      if (p.user.toString() !== data.createdBy.toString()) {
        participants.push({
          user: p.user,
          status: "pending",
          paymentStatus: "pending",
          invitedAt: new Date(),
        });
        sendNotification(
          notificationMessages.Challenge.CHALLENGE_INVITATION.title,
          notificationMessages.Challenge.CHALLENGE_INVITATION.body(data.title),
          p.user
        );
      }
    });
  }

  // Create notifications for all participants
  if (Array.isArray(data.participants)) {
    const notificationPromises = data.participants
      .filter(p => p.user.toString() !== data.createdBy.toString())
      .map(p => {
        return createNotification({
          userId: p.user,
          title: notificationMessages.Challenge.CHALLENGE_INVITATION.title,
          message: notificationMessages.Challenge.CHALLENGE_INVITATION.body(data.title),
          type: "info",
          notificationType: "challenge",
        });
      });

    await Promise.all(notificationPromises);
  }

  data.participants = participants;

  /* ----------------------------------------------------------------
   * 2.  Persist in DB
   * ---------------------------------------------------------------- */
  const challenge = await createChallengeInDB(data);

  /* ----------------------------------------------------------------
   * 3.  Build mailing list
   * ---------------------------------------------------------------- */
  let usersForEmail = [];

  if (challenge.createdByModel === "Admin" && challenge.inviteAllUsers) {
    // Global admin challenge → notify everyone (except creator)
    usersForEmail = await getUsersListFromDB();
  } else {
    // Only those participants with status "pending"
    usersForEmail = challenge.participants
      .filter((p) => p.status === "pending")
      .map((p) => p.user);
  }

  /* ----------------------------------------------------------------
   * 4.  Send e‑mails via SQS
   * ---------------------------------------------------------------- */
  usersForEmail.forEach((user) => {
    const fullName = `${user?.firstName} ${user?.lastName}`.trim();

    sendEmailToQueue({
      to: user.email,
      subject: EMAIL_SUBJECTS.CHALLENGE_INVITATION,
      html: challengeInvitation(
        fullName,
        challenge.createdByModel === "User"
          ? `${challenge.createdBy.firstName} ${challenge.createdBy.lastName}`
          : "WOD PRO Admin Team",
        challenge.title,
        challenge.startDate.toLocaleDateString(),
        challenge.endDate.toLocaleDateString(),
        challenge.description,
        `${process.env.FRONTEND_URL}/challenges/${challenge._id}/${user._id}`,
        challenge.createdByModel === "Admin"
      ),
    });
    sendNotification(
      notificationMessages.Challenge.ADMIN_CHALLENGE_INVITATION.title,
      notificationMessages.Challenge.ADMIN_CHALLENGE_INVITATION.body(data.title),
      user._id
    );
  });

  return challenge;
};

export const updateChallenge = async (challengeId, data) => {
  const challenge = await getChallengeByIdFromDB(challengeId);
  if (!challenge) {
    const error = new Error(responseMessages.fail.CHALLENGE_NOT_FOUND);
    error.statusCode = status.NOT_FOUND;
    throw error;
  }

  /* ----------------------------------------
   * Extract add/removeParticipants
   * ---------------------------------------- */
  const addUserIds = data.addParticipants || [];
  const removeUserIds = data.removeParticipants || [];
  delete data.addParticipants;
  delete data.removeParticipants;

  // Extract current participant user IDs
  const currentParticipantIds = challenge.participants.map((p) =>
    p.user.toString()
  );

  /* ----------------------------------------
   * Handle New Participants (Add)
   * ---------------------------------------- */
  const newParticipants = [];
  const newUserIdsToEmail = [];

  addUserIds.forEach((userId) => {
    const alreadyExists = currentParticipantIds.includes(userId.toString());
    if (!alreadyExists) {
      newParticipants.push({
        user: userId,
        status: "pending",
        paymentStatus: "pending",
        invitedAt: new Date(),
      });
      newUserIdsToEmail.push(userId.toString());
    }
  });

  challenge.participants.push(...newParticipants);

  /* ----------------------------------------
   * Handle Removed Participants
   * ---------------------------------------- */
  const removedUserIdsToEmail = [];
  challenge.participants = challenge.participants.filter((p) => {
    const isRemoved = removeUserIds.includes(p.user.toString());
    if (isRemoved) removedUserIdsToEmail.push(p.user.toString());
    return !isRemoved;
  });

  /* ----------------------------------------
   * Update fields (title, description, etc.)
   * ---------------------------------------- */
  Object.assign(challenge, data);
  await challenge.save();

  /* ----------------------------------------
   * Populate references
   * ---------------------------------------- */
  await challenge.populate([
    {
      path: "participants.user",
      select: "firstName lastName email profilePicture",
    },
    { path: "category", select: "name unit" },
    { path: "createdBy", select: "firstName lastName email profilePicture" },
  ]);

  /* ----------------------------------------
   * Notify newly added users
   * ---------------------------------------- */
  if (newUserIdsToEmail.length > 0) {
    const newUsers = await getUsersByIdsFromDB(newUserIdsToEmail);

    newUsers.forEach((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.trim();

      sendEmailToQueue({
        to: user.email,
        subject: EMAIL_SUBJECTS.CHALLENGE_INVITATION,
        html: challengeInvitation(
          fullName,
          challenge.createdByModel === "User"
            ? `${challenge.createdBy.firstName} ${challenge.createdBy.lastName}`
            : "WOD PRO Admin Team",
          challenge.title,
          challenge.startDate.toLocaleDateString(),
          challenge.endDate.toLocaleDateString(),
          challenge.description,
          `${process.env.FRONTEND_URL}/challenges/${challenge._id}/${user._id}`,
          challenge.createdByModel === "Admin"
        ),
      });
    });
  }

  /* ----------------------------------------
   * Notify removed users
   * ---------------------------------------- */
  if (removedUserIdsToEmail.length > 0) {
    const removedUsers = await getUsersByIdsFromDB(removedUserIdsToEmail);

    removedUsers.forEach((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.trim();

      sendEmailToQueue({
        to: user.email,
        subject: EMAIL_SUBJECTS.CHALLENGE_REMOVED,
        html: challengeRemoval(fullName, challenge.title),
      });
    });
  }

  return challenge;
};

export const savePaymentDetails = async (data) => {
  const challenge = await getChallengeByIdFromDB(data.challenge);
  if (!challenge) {
    const error = new Error(responseMessages.fail.CHALLENGE_NOT_FOUND);
    error.statusCode = status.NOT_FOUND;
    throw error;
  }

  // Save payment in DB
  const payment = await savePaymentDetailsInDB({
    ...data,
    status: "completed",
    type: "Challenge",
  });

  const userIdStr = data.user.toString();

  const participantIndex = challenge.participants.findIndex(
    (p) => p.user.toString() === userIdStr
  );

  if (participantIndex !== -1 && participantIndex !== undefined) {
    challenge.participants[participantIndex].paymentId = payment._id;
    challenge.participants[participantIndex].paymentStatus = "completed";
    challenge.participants[participantIndex].joinedAt = new Date();
  }
  await challenge.save();

  // Optionally populate if needed
  await challenge.populate([
    {
      path: "participants.user",
      select: "firstName lastName email profilePicture",
    },
    { path: "category", select: "name unit" },
    { path: "createdBy", select: "firstName lastName email profilePicture" },
  ]);

  /* ----------------------------------------------------------------
      Add kettlebucks to challenge creator
      ------------------------------------------------------------------*/

  if (data?.user) {
    await saveActivityLog(data?.user, "JOIN_CHALLENGE");
  }

  return challenge;
};

export const getMyInvitedChallenges = async (userId) => {
  const challenges = await getMyInvitedChallengesFromDB(userId);

  return challenges;
};

export const getMyChallenges = async (userId) => {
  const challenges = await getMyChallengesFromDB(userId);

  // Fetch all "uploaded" statuses concurrently
  const uploadedStatuses = await Promise.all(
    challenges.map((challenge) =>
      getChallengeResultByIdsFromDB(challenge._id, userId)
    )
  );

  const createdByMe = [];
  const invitedOrAdmin = [];

  challenges.forEach((challenge, index) => {
    const result = uploadedStatuses[index];
    const videoUrls = result?.videoUrls;

    const uploaded = videoUrls ? Object.keys(videoUrls).length > 0 : false;

    // Convert challenge to plain object if needed (especially for Mongoose docs)
    const plainChallenge = {
      ...(challenge.toObject?.() ?? challenge),
      uploaded,
    };

    if (plainChallenge.createdBy?._id?.toString() === userId.toString()) {
      createdByMe.push(plainChallenge);
    } else {
      invitedOrAdmin.push(plainChallenge);
    }
  });

  return {
    createdByMe,
    invitedOrAdmin,
  };
};

export const respondToChallenge = async (challengeId, userId, action) => {
  const challenge = await getChallengeByIdFromDB(challengeId);
  if (!challenge) {
    const error = new Error(responseMessages.fail.CHALLENGE_NOT_FOUND);
    error.statusCode = status.NOT_FOUND;
    throw error;
  }

  if (challenge.createdByModel === "User") {
    const userIdStr = userId.toString();
    const participantIndex = challenge.participants.findIndex(
      (p) => p.user.toString() === userIdStr
    );
    // Update participant's response
    if (participantIndex !== -1) {
      challenge.participants[participantIndex].status = action;
      challenge.participants[participantIndex].respondedAt = new Date();
    }
  } else {
    challenge.participants.push({
      user: userId,
      isOwner: false,
      status: action,
      paymentStatus: "pending",
      invitedAt: challenge.createdAt,
      respondedAt: new Date(),
    });
  }

  await challenge.save();

  return challenge;
};

export const saveResults = async (data) => {
  data.finalScore = data.userScore;

  const existingResult = await getChallengeResultByIdsFromDB(
    data.challengeId,
    data.userId
  );
  if (existingResult) {
    const error = new Error(responseMessages.fail.RESULT_ALREADY_EXISTS);
    error.status = status.CONFLICT;
    throw error;
  }

  const challenge = await saveChallengeResultsInDB(data);

  return challenge;
};

export const getChallengeRanking = async (challengeId) => {
  let challengesRanking = await getAllChallengeResultsFromDB(challengeId);

  // Populate userId and rename it to 'user'
  challengesRanking = await Promise.all(
    challengesRanking.map(async (challenge) => {
      const populated = await challenge.populate(
        "userId challengeId",
        "firstName lastName profilePicture email country category",
      );
      const category = await ChallengeCategories.findById(populated.challengeId.category).select('unit name').lean();

      // Convert to plain object and rename userId to user
      const obj = populated.toObject();
      obj.user = obj.userId;
      obj.challengeId = obj.challengeId.category;
      obj["challengeCategoryName"] = category.name;
      obj["challengeCategoryUnit"] = category.unit;
      delete obj.userId;


      return obj;
    })
  );

  challengesRanking = challengesRanking.sort((a, b) => a.rank - b.rank);

  return challengesRanking;
};

export const updateChallengeResult = async (resultId, data) => {
  const updatedResult = await updateChallengeResultInDB(resultId, data);

  return updatedResult;
};






export const deleteChallengeCategory = async (categoryId) => {
        const result = await ChallengeCategories.deleteOne({ _id: categoryId });
        if (result.deletedCount === 0) {
            throw new Error('No category found with the provided ID.');
        }
        return result; 
};



export const editCategory=async(name,unit,categoryId)=>{
const result = await ChallengeCategories.updateOne(
            { _id: categoryId }, 
            { $set: { name: name, unit: unit } }
        );

  return result

}