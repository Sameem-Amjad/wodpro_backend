import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/responseMessages.js";
import { getTeamsByCategoryAndTitle, getUsersByCategoryAndTitle, getWorkoutsByFilters, getChallengeByFilters, getWorkoutsVideosByFilters, getChallengesVideosByFilters, giveFeedbackToChallengeSubmission, giveFeedbackToWorkoutSubmission, updateChallenge, getCouponsByFilter, markPaymentAsPaid, getUsersPaymentRequestsFromService, getParticipantsByCategoryAndDivision, updateUserCategoryService, giveDivisionToParticipantsRanking, getTopRankingCategory, removeUserFromTeamService, createTeamFromAdminService, getAllUsersFromService, markAsGrandFinalistToParticipantsRanking } from "../services/admin.services.js";
import { deleteUserById, hardDeleteUserById } from "../../../repositories/user/user.repository.js";
import { isChallengeSubmissionsJudged } from "../../../repositories/challenges/challengeResult.repository.js";
import { createTeamFromAdmin } from "../../../repositories/team/team.repository.js";

export const getUsers = async (req, res) => {
    try {
        let { workoutTitle, phase, category, searchName, isPaid, page = 1, limit = 10 } = req.body;
        const result = await getUsersByCategoryAndTitle({ workoutTitle, phase, category, searchName, isPaid, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_USERS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getTeams = async (req, res) => {
    try {
        let { workoutTitle, phase, category, searchName, page = 1, limit = 10 } = req.body;
        const result = await getTeamsByCategoryAndTitle({ workoutTitle, phase, category, searchName, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_TEAMS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getWorkouts = async (req, res) => {
    try {
        let { seasonId, phase, type, workOutStatus, searchName, page = "1", limit = "10" } = req.body;
        const result = await getWorkoutsByFilters({ seasonId, phase, type, workOutStatus, searchName, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_WORKOUTS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getChallenge = async (req, res) => {
    try {
        let { type, challengeStatus, searchName, page = 1, limit = 10 } = req.body;
        const result = await getChallengeByFilters({ type, challengeStatus, searchName, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_CHALLENGE,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getWorkoutsVideos = async (req, res) => {
    try {
        let { workoutTitle = "", category = "", workOutSubmissionStatus = "", searchName = "", page = 1, limit = 10 } = req.body;
        const result = await getWorkoutsVideosByFilters({ workoutTitle, category, workOutSubmissionStatus, searchName, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_WORKOUTS_VIDEOS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getChallengesVideos = async (req, res) => {
    let { challengeTitle = "", challengeCategory = "", challengeSubmissionStatus = "", searchName = "", page = 1, limit = 10 } = req.body;
    try {
        const result = await getChallengesVideosByFilters({ challengeTitle, challengeCategory, challengeSubmissionStatus, searchName, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_CHALLENGES_VIDEOS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const handleGiveFeedbackToChallengeSubmission = async (req, res) => {
    try {
        let admin = req.user;
        let judgeId = admin._id;
        let { challengeSubmissionId, feedBack, finalScore } = req.body;
        let result = await giveFeedbackToChallengeSubmission({ challengeSubmissionId, feedBack, finalScore, judgeId });
        ResponseHandler.success(
            res,
            {},
            responseMessages.success.FEEDBACK_GIVEN_SUCCESSFULLY,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const handleGiveFeedbackToWorkoutSubmission = async (req, res) => {

    try {
        let admin = req.user;
        let judgeId = admin._id;
        let { workOutSubmissionId, feedBack, finalScore, isCompleted } = req.body;
        let result = await giveFeedbackToWorkoutSubmission({ workOutSubmissionId, feedBack, finalScore, judgeId, isCompleted });
        ResponseHandler.success(
            res,
            {},
            responseMessages.success.FEEDBACK_GIVEN_SUCCESSFULLY,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const handleUpdateChallenge = async (req, res) => {
    try {
        let adminId = req.user._id;
        let { challengeId, challengeStatus, endDate } = req.body;
        if (challengeStatus === "Completed") {
            const isSubmissionCompleted = await isChallengeSubmissionsJudged(challengeId);
            if (!isSubmissionCompleted) {
                return ResponseHandler.fail(res,
                    "All challenge submissions must be judged before marking the challenge as Completed.",
                    status.BAD_REQUEST);
            }
        }
        let result = await updateChallenge({ challengeId, challengeStatus, endDate, adminId });
        ResponseHandler.success(
            res,
            {},
            responseMessages.success.UPDATE_CHALLENGE_STATUS,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const deleteUser = async (req, res) => {
    try {
        let { id } = req.params;
        let result = await deleteUserById(id);
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.USER_DELETED_SUCCESSFULLY,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}


export const getCouponsAdmin = async (req, res) => {
    try {
        const { page, limit, type, Status, product } = req.body
        let result = await getCouponsByFilter({ page, limit, type, Status, product })
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.COUPONS_FETCHED_SUCCESSFULLY,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }

}
export const getUsersPaymentRequests = async (req, res) => {
    try {
        let { page = 1, limit = 10, type } = req.body;
        let result = await getUsersPaymentRequestsFromService({ page, limit, type });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_PAYMENT_REQUESTS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const handlePaidToUser = async (req, res) => {
    try {
        let { walletHistoryId } = req.body;
        let adminId = req.user._id;
        let result = await markPaymentAsPaid({ walletHistoryId, adminId });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.PAID_TO_USER_SUCCESSFULLY,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const getParticipantsByCategory = async (req, res) => {
    try {
        let { division, phase, seasonId } = req.body;

        let result = await getParticipantsByCategoryAndDivision({ division, phase, seasonId });

        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_PARTICIPANTS_SUCCESSFULLY,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}



export const updateUserCategory = async (req, res) => {
    try {
        const { id, category } = req.body;
        let result = await updateUserCategoryService({ id, category })
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.UPDATED_USER_CATEGORY,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }

}
export const getTopUserInRankingByCategory = async (req, res) => {
    try {
        let { category, phase, seasonId, page = 1, limit = 10 } = req.body;
        let result = await getTopRankingCategory({ category, phase, seasonId, page, limit });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_USERS,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }

}
export const giveDivision = async (req, res) => {
    try {
        let { rankingId, division, phase, seasonId } = req.body;
        let result = await giveDivisionToParticipantsRanking({ rankingId, division, phase, seasonId });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_USERS,
            status.OK
        );

    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const markAsGrandFinalist = async (req, res) => {
    try {
        let { rankingId, seasonId, phase } = req.body;
        let result = await markAsGrandFinalistToParticipantsRanking({ rankingId, seasonId, phase });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.MARKED_AS_GRAND_FINALIST,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}


export const removeUser = async (req, res) => {
    try {
        let { userid, teamid } = req.body;
        let result = await removeUserFromTeamService(userid, teamid)
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.REMOVED_USER_FROM_TEAM,
            status.OK
        );
    }
    catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}



export const getCreateTeamFromAdmin = async (req, res) => {
    try {
        const {
            name,
            category,
            captainEmail,
            memberEmails,
            feePaid,
            seasonId,
        } = req.body;

        const servicePayload = {
            name,
            category,
            captainEmail,
            seasonId,
            feePaid: feePaid === 'true',
            memberEmails: Array.isArray(memberEmails) ? memberEmails : [memberEmails].filter(Boolean),
        };

        const result = await createTeamFromAdminService(req.body)

        ResponseHandler.success(
            res,
            result,
            responseMessages.success.CREATE_TEAM_FROM_ADMIN,
            status.OK
        );

    } catch (error) {
        console.error("Error creating team from admin:", error);
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const result = await getAllUsersFromService();
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.GET_USERS,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}

export const hardDeleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await hardDeleteUserById({ _id: id });
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.USER_HARD_DELETED_SUCCESSFULLY,
            status.OK
        );
    } catch (error) {
        ResponseHandler.fail(res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR);
    }
}