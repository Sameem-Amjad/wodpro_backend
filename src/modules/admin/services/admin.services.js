import mongoose from "mongoose";
import { EMAIL_SUBJECTS } from "../../../constants/emailSubjects.js";
import { POSITIONS } from "../../../constants/enums.js";
import notificationMessages from "../../../constants/message.js";
import challengeModel from "../../../models/challenge.model.js";
import { getParticipantsByCategoryAndDivisionFromDB, getTeamsWorkoutStats, getUserWorkoutStats, getTopRankingParticipantByCategory, getAllUsersFromDB } from "../../../repositories/admin/admin.repositories.js"
import { feedbackToChallengeSubmission, getChallengesVideosThroughFilters } from "../../../repositories/challenges/challengeResult.repository.js";
import { getChallengesThroughFilters, updateChallengeFromId } from "../../../repositories/challenges/challenges.repository.js";
import { hardDeleteUserById } from "../../../repositories/user/user.repository.js";
import { getWallet, getWalletById, updateWallet } from "../../../repositories/wallet/wallet.repositories.js";
import { getSingleWalletHistory, getUsersPaymentRequestsFromDB, updateWalletHistory } from "../../../repositories/wallet/walletHistory.repositories.js";
import { getWorkoutsThroughFilters } from "../../../repositories/workout/workout.repository.js";
import { getWorkoutsVideosThroughFilters, feedbackToWorkoutSubmission } from "../../../repositories/workout/workoutSubmission.repository.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";
import { challengeWinner } from "../../../templates/emails/challengeWinner.js";
import { sendEmailToQueue } from "../../../utils/sqs/sendMailtoQueue.js";
import { saveActivityLog } from "../../kettlebucks/services/kettlebucks.services.js";
import { getCouponsThroughFilters } from "../../../repositories/coupon/coupon.repository.js";
import { giveDivision } from "../../../repositories/ranking/ranking.repository.js";
import { updateUserCategory } from "../../../repositories/participation/participation.repository.js";
import { createTeamFromAdmin, removeUserFromTeam } from "../../../repositories/team/team.repository.js";

export const getUsersByCategoryAndTitle = async ({ workoutTitle = "", phase = "", category = "", searchName = "", isPaid = "null", page = 1, limit = 10 }) => {

    const result = await getUserWorkoutStats({
        page,
        limit,
        phase,
        category,
        searchName,
        isPaid,
        workoutTitle,
    });
    return result;
}

export const getTeamsByCategoryAndTitle = async ({ workoutTitle = "", phase = "", category = "", searchName = "", page = 1, limit = 10 }) => {

    const result = await getTeamsWorkoutStats({
        page,
        limit,
        phase,
        category,
        searchName,
        workoutTitle,
    });
    return result;
}

export const getWorkoutsByFilters = async ({ seasonId = "", phase = "", type = "", workOutStatus, searchName = "", page, limit }) => {

    const result = await getWorkoutsThroughFilters({
        seasonId,
        phase,
        type,
        workOutStatus,
        searchName,
        page,
        limit
    });
    return result;
}

export const getChallengeByFilters = async ({ type = "", challengeStatus = "", searchName = "", page, limit }) => {

    const result = await getChallengesThroughFilters({
        type,
        challengeStatus,
        searchName,
        page,
        limit
    });
    return result;
}

export const getWorkoutsVideosByFilters = async ({ workoutTitle = "", category = "", workOutSubmissionStatus = "", searchName = "", page, limit }) => {
    const result = await getWorkoutsVideosThroughFilters({
        workoutTitle,
        category,
        workOutSubmissionStatus,
        searchName,
        page,
        limit
    });
    return result;
}

export const getChallengesVideosByFilters = async ({ challengeTitle = "", challengeCategory = "", challengeSubmissionStatus = "", searchName = "", page, limit }) => {
    const result = await getChallengesVideosThroughFilters({
        challengeTitle,
        challengeCategory,
        challengeSubmissionStatus,
        searchName,
        page,
        limit
    });
    return result;
}

export const giveFeedbackToChallengeSubmission = async ({ challengeSubmissionId, feedBack, finalScore, judgeId }) => {
    const result = await feedbackToChallengeSubmission({
        challengeSubmissionId,
        feedBack,
        finalScore,
        judgeId
    });
    return result;
}

export const giveFeedbackToWorkoutSubmission = async ({ workOutSubmissionId, feedBack, finalScore, judgeId, isCompleted }) => {
    const result = await feedbackToWorkoutSubmission({
        workOutSubmissionId,
        feedBack,
        finalScore,
        judgeId,
        isCompleted
    });
    return result;
}

// export const updateChallenge = async ({ challengeId, challengeStatus, endDate, adminId }) => {
//     const result = await updateChallengeFromId({
//         challengeId,
//         challengeStatus,
//         endDate,
//         adminId
//     });
//     let { winners, challenge, challengeCreator, createdByIsAdmin } = result;
//     if (winners && winners.length > 0 && challenge) {
//         for (let winner of winners) {
//             sendEmailToQueue(
//                 {
//                     to: winner.userId.email,
//                     subject: EMAIL_SUBJECTS.CHALLENGE_WINNER,
//                     html: challengeWinner(
//                         `${winner.userId.firstName} ${winner.userId.lastName}`,
//                         `${challengeCreator.firstName} ${challengeCreator.lastName}`,
//                         challenge.title,
//                         challenge.startDate.toLocaleDateString(),
//                         challenge.endDate.toLocaleDateString(),
//                         challenge.description,
//                         winner.rank === 1 ? "1st Place" : winner.rank === 2 ? "2nd Place" : "3rd Place",
//                         createdByIsAdmin
//                     )
//                 }
//             );
//             sendNotification(
//                 notificationMessages.Challenge.CHALLENGE_WINNER.title,
//                 notificationMessages.Challenge.CHALLENGE_WINNER.body(challenge.title, winner.rank === 1 ? POSITIONS[0] : winner.rank === 2 ? POSITIONS[1] : POSITIONS[2]),
//                 [winner._id]
//             );

//             await saveActivityLog(winner.userId._id, "WIN_CHALLENGE");

//             let wallet = await updateWallet({ userId: winner.userId._id, updateData: { $inc: { balance: winner.prize } } });
//             await updateWalletHistory(null, wallet._id, {
//                 amount: winner.prize, oldBalance: wallet.balance === 0 ? 0 : wallet.balance - winner.prize, newBalance: wallet.balance, type: 'earn', category: 'challenge', challengeId: challenge._id
//             });

//         }
//     }
//     return challenge;
// }


export const updateChallenge = async ({ challengeId, challengeStatus, endDate, adminId }) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const result = await updateChallengeFromId({
            challengeId,
            challengeStatus,
            endDate,
            adminId
        });

        let { winners, challenge, challengeCreator, createdByIsAdmin } = result;

        if (winners && winners.length > 0 && challenge) {
            for (let winner of winners) {
                // ✅ Emails/notifications should not be inside the transaction
                // (they are external side-effects). Do them after commit.

                // Update wallet with transaction
                let wallet = await updateWallet(
                    { userId: winner.userId._id, updateData: { $inc: { balance: winner.prize } } },
                    session // pass session
                );

                await updateWalletHistory(
                    null,
                    wallet._id,
                    {
                        amount: winner.prize,
                        oldBalance: wallet.balance - winner.prize,
                        newBalance: wallet.balance,
                        type: "earn",
                        category: "challenge",
                        challengeId: challenge._id
                    },
                    session
                );

                await saveActivityLog(winner.userId._id, "WIN_CHALLENGE", session);
            }
        }

        // ✅ Commit transaction if all DB ops succeed
        await session.commitTransaction();
        session.endSession();

        // ✅ Send emails & notifications AFTER commit
        if (winners && winners.length > 0 && challenge) {
            for (let winner of winners) {
                sendEmailToQueue({
                    to: winner.userId.email,
                    subject: EMAIL_SUBJECTS.CHALLENGE_WINNER,
                    html: challengeWinner(
                        `${winner.userId.firstName} ${winner.userId.lastName}`,
                        `${challengeCreator.firstName} ${challengeCreator.lastName}`,
                        challenge.title,
                        challenge.startDate.toLocaleDateString(),
                        challenge.endDate.toLocaleDateString(),
                        challenge.description,
                        winner.rank === 1 ? "1st Place" : winner.rank === 2 ? "2nd Place" : "3rd Place",
                        createdByIsAdmin
                    )
                });

                sendNotification(
                    notificationMessages.Challenge.CHALLENGE_WINNER.title,
                    notificationMessages.Challenge.CHALLENGE_WINNER.body(
                        challenge.title,
                        winner.rank === 1 ? POSITIONS[0] : winner.rank === 2 ? POSITIONS[1] : POSITIONS[2]
                    ),
                    [winner._id]
                );
            }
        }

        return challenge;
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        throw err;
    }
};

export const deleteUserById = async ({ userId }) => {
    const result = await hardDeleteUserById({ _id: userId });
    return result;
}


export const getCouponsByFilter = async ({ page = 1, limit = 20, type = "", product = "", Status }) => {

    const coupons = await getCouponsThroughFilters({
        page,
        limit,
        type,
        product,
        Status
    })

    return coupons
}

export const getUsersPaymentRequestsFromService = async ({ page = 1, limit = 10, type }) => {
    try {
        let paymentRequest = await getUsersPaymentRequestsFromDB({ page, limit, type });
        return paymentRequest;
    } catch (error) {
        throw error;
    }
};

export const markPaymentAsPaid = async ({ walletHistoryId, adminId }) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        let walletHistory = await getSingleWalletHistory(walletHistoryId);
        if (!walletHistory) {
            throw new Error("Wallet history not found");
        }
        if (walletHistory) {
            let wallet = await getWalletById(walletHistory.walletId);
            let updateData = {
                type: 'redeem',
                approvedBy: adminId,
                oldBalance: wallet.balance,
                newBalance: wallet.balance - walletHistory.amount,
            };
            await updateWalletHistory(walletHistoryId, null, updateData, session);
            await updateWallet({ userId: wallet.userId, updateData: { $inc: { balance: -walletHistory.amount } } }, session);
        }
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
    await session.commitTransaction();
    session.endSession();
    return true;
}

export const getParticipantsByCategoryAndDivision = async ({ division = "", phase = "", seasonId }) => {
    const result = await getParticipantsByCategoryAndDivisionFromDB({
        division,
        phase,
        seasonId

    });
    return result;
}


export const updateUserCategoryService = async ({ id, category }) => {
    const result = await updateUserCategory({ id, category });
    return result
}


export const getTopRankingCategory = async ({ category = "", phase, seasonId, page = 1, limit = 10 }) => {
    const result = await getTopRankingParticipantByCategory({
        category,
        phase,
        seasonId,
        page,
        limit
    });
    return result;
}

export const giveDivisionToParticipantsRanking = async ({ rankingId, division, phase, seasonId }) => {
    let ranking = await giveDivision(rankingId, division, phase, seasonId);
    return ranking;
}

export const markAsGrandFinalistToParticipantsRanking = async ({ rankingId, phase, seasonId }) => {
    let ranking = await giveDivision(rankingId, "Grand Final", phase, seasonId, true);
    return ranking;
}

export const removeUserFromTeamService = async (userid, teamid) => {

    let result = await removeUserFromTeam(userid, teamid)
    return result
}



export const createTeamFromAdminService = async (servicePayload) => {
    let result = await createTeamFromAdmin(servicePayload)
    return result

}


export const getAllUsersFromService = async () => {
    let results = await getAllUsersFromDB();
    return results;
}