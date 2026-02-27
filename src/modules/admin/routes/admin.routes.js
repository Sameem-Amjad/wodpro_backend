import express from "express";
import Paths from "../../../constants/Paths.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { categoryValidate, validate, validateParam } from "../../../middlewares/validation.middleware.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { getUsersValidation, getWorkOutsValidation, getChallengeValidator, getChallengeSubmissionsValidator, getWorkoutSubmissionsValidator, updateChallengeStatusValidator, userIdValidator, getPaymentsRequestsValidator, getCouponsValidator, paidToUserValidator, categoryDivisionValidator, getCreateAdminTeamValidator, getChangeUserCategoryValidator, getDivisionValidator, getRemoveTeamMemberValidator, categoryClosedCheck, getGrandFinalValidator } from "../validators/getUsersValidation.validator.js";
import { getUsers, getTeams, getWorkouts, getChallenge, getWorkoutsVideos, getChallengesVideos, handleGiveFeedbackToChallengeSubmission, handleGiveFeedbackToWorkoutSubmission, handleUpdateChallenge, deleteUser, getUsersPaymentRequests, handlePaidToUser, getCouponsAdmin, getParticipantsByCategory, updateUserCategory, giveDivision, getTopUserInRankingByCategory, removeUser, getCreateTeamFromAdmin, getAllUsers, hardDeleteUser, markAsGrandFinalist } from "../controllers/admin.controllers.js";


const router = express.Router();

router.post(
    Paths.Admin.GetUsers,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getUsersValidation),
    asyncHandler(getUsers)
)

router.post(
    Paths.Admin.GetTeams,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getUsersValidation),
    asyncHandler(getTeams)
)

router.post(
    Paths.Admin.GetWorkouts,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getWorkOutsValidation),
    asyncHandler(getWorkouts)
)

router.post(
    Paths.Admin.GetChallenge,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getChallengeValidator),
    asyncHandler(getChallenge)
)

router.post(
    Paths.Admin.GetWorkoutsSubmissions,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getWorkOutsValidation),
    asyncHandler(getWorkoutsVideos)
)

router.post(
    Paths.Admin.GetChallengesSubmissions,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getChallengeValidator),
    asyncHandler(getChallengesVideos)
)

router.post(
    Paths.Admin.GiveFeedbackToChallengeSubmission,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getChallengeSubmissionsValidator),
    asyncHandler(handleGiveFeedbackToChallengeSubmission)
)

router.post(
    Paths.Admin.GiveFeedbackToWorkoutSubmission,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(getWorkoutSubmissionsValidator),
    asyncHandler(handleGiveFeedbackToWorkoutSubmission)
)

router.patch(
    Paths.Admin.UpdateChallenge,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(updateChallengeStatusValidator),
    asyncHandler(handleUpdateChallenge)
)

router.delete(
    Paths.Admin.DeleteUser,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validateParam(userIdValidator),
    asyncHandler(deleteUser)
)

router.post(
    Paths.Admin.GetCoupons,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getCouponsValidator),
    asyncHandler(getCouponsAdmin)
)
router.post(
    Paths.Admin.GetPaymentRequests,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getPaymentsRequestsValidator),
    asyncHandler(getUsersPaymentRequests)
)

router.post(
    Paths.Admin.PaidToUser,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(paidToUserValidator),
    asyncHandler(handlePaidToUser)
)

router.post(
    Paths.Admin.ParticipantsByCategory,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(categoryDivisionValidator),
    asyncHandler(getParticipantsByCategory)
)

router.post(
    Paths.Admin.CreateTeam,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getCreateAdminTeamValidator),
    // categoryValidate(categoryClosedCheck),
    asyncHandler(getCreateTeamFromAdmin)
)

router.post(
    Paths.Admin.ChangeUserCategory,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getChangeUserCategoryValidator),
    asyncHandler(updateUserCategory)
)

// router.post(
//     Paths.Admin.GetUserByCategory,
//     asyncHandler(authenticate),
//     authorize("superAdmin", "admin"),
//     validate(categoryDivisionValidator),
//     AttachActiveSeason,
//     asyncHandler(getParticipantsByCategory)
// )

router.post(
    Paths.Admin.GetUserByCategory,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    validate(categoryDivisionValidator),
    asyncHandler(getTopUserInRankingByCategory)
)

router.post(
    Paths.Admin.GivenDivision,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getDivisionValidator),
    asyncHandler(giveDivision)
)

router.post(
    Paths.Admin.MarkAsGrandFinalist,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getGrandFinalValidator),
    asyncHandler(markAsGrandFinalist)
)

router.post(
    Paths.Admin.RemoveTeamMember,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validate(getRemoveTeamMemberValidator),
    asyncHandler(removeUser)
)

router.get(
    Paths.Admin.GetAllUsers,
    asyncHandler(authenticate),
    authorize("superAdmin", "admin"),
    asyncHandler(getAllUsers)
)

router.delete(
    Paths.Admin.HardDeleteUser,
    asyncHandler(authenticate),
    authorize("superAdmin"),
    validateParam(userIdValidator),
    asyncHandler(hardDeleteUser)
)
export default router;
