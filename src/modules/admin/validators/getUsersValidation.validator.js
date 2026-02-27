import { string, z } from "zod";
import { titleValidator, categoryValidator, phaseValidator, workoutTypeValidator, isoEndDate } from "../../../utils/validators/index.js";

export const getUsersValidation = z.object({
    workoutTitle: titleValidator,
    phase: phaseValidator,
    category: categoryValidator,
    searchName: z.string().min(1).max(100).optional(),
    isPaid: z.enum(["true", "false", "null"]).optional(),
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(100).optional(),
}).strict();

export const userIdValidator = z.object({
    id: z.string().min(1).max(100)
}).strict();

export const getWorkOutsValidation = z.object({
    seasonId: z.string().min(1).max(100).optional(),
    phase: phaseValidator,
    type: workoutTypeValidator,
    category: categoryValidator,
    workoutTitle: titleValidator,
    workOutSubmissionStatus: z.enum(["Pending", "Reviewed"]).optional(),
    workOutStatus: z.boolean().optional(),
    searchName: z.string().min(1).max(100).optional(),
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(1000).optional()
}).strict();

export const getChallengeValidator = z.object({
    type: z.string().min(2).max(100).optional(),
    challengeTitle: titleValidator,
    challengeCategory: z.string().min(2).max(100).optional(),
    challengeSubmissionStatus: z.enum(["Pending", "Reviewed"]).optional(),
    challengeStatus: z.enum(["Ongoing", "Completed", "Pending Review"]).optional(),
    searchName: z.string().min(1).max(100).optional(),
    endDate: z.date().optional(),
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(1000).optional()
}).strict();

export const getChallengeSubmissionsValidator = z.object({
    challengeSubmissionId: z.string().min(1).max(100),
    feedBack: z.string().min(2).max(500),
    finalScore: z.number().min(1).max(100000),
}).strict();

export const getWorkoutSubmissionsValidator = z.object({
    workOutSubmissionId: z.string().min(1).max(100),
    feedBack: z.string().min(2).max(500),
    finalScore: z.number().min(1).max(100000),
    isCompleted: z.boolean().optional(),
}).strict();

export const updateChallengeStatusValidator = z.object({
    challengeId: z.string().min(1).max(100),
    challengeStatus: z.enum(["Ongoing", "Completed", "Pending Review"]).optional(),
    endDate: isoEndDate
}).strict();



export const getCouponsValidator = z.object({
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(100).optional(),

    type: z.enum(["percentage", "fixed"]).optional(),

    product: z.enum([
        "League Registration",
        "Challenges",
        "Programs",
    ]).optional(),
    Status: z.boolean().optional(),
})



export const getPaymentsRequestsValidator = z.object({
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(100).optional(),
    type: z.enum(['earn', 'redeem', 'in process']).optional(),
}).strict();

export const paidToUserValidator = z.object({
    walletHistoryId: z.string().min(1).max(100),
}).strict();

export const categoryDivisionValidator = z.object({
    category: categoryValidator.optional(),
    phase: phaseValidator,
    seasonId: z.string().min(1).max(100),
    division: z.string().min(1).max(100).optional(),
    page: z.number().min(1).optional(),
    limit: z.number().min(1).max(100).optional(),
}).strict();


export const categoryClosedCheck = z.object({
    category: categoryValidator.refine(
        (val) => {
            const closedCategories = [
                "Scaled Teams MMMF",
                "Intermediate Teams MMMF",
                "Scaled Pairs MF"
            ];
            return !closedCategories.includes(val);
        }
        , { message: "Participation for this category is closed" }
    )
}).strict();



export const getCreateAdminTeamValidator = z.object({
    category: categoryValidator.refine(
        (val) => {
            const closedCategories = [
                "Scaled Teams MMMF",
                "Intermediate Teams MMMF",
                "Scaled Pairs MF"
            ];
            return !closedCategories.includes(val);
        }, { message: "Participation for this category is closed" }
    ),
    name: z.string().min(1).max(100),
    captainEmail: z.string().email("Invalid captain email address."),
    invitedEmails: z.array(z.string().email("One or more invited emails are invalid.")).optional(),
    feePaid: z.coerce.boolean().optional(),
    seasonId: z.string().min(1).max(100)

}).strict();



export const getChangeUserCategoryValidator = z.object({
    id: z.string().min(1).max(200),
    category: categoryValidator
});


export const getCategoryValidator = z.object({
    category: categoryValidator,
}).strict();

export const getDivisionValidator = z.object({
    division: z.string().min(1).max(100),
    rankingId: z.string().min(1).max(100),
    seasonId: z.string().min(1).max(100),
    phase: phaseValidator
}).strict();

export const getGrandFinalValidator = z.object({
    rankingId: z.string().min(1).max(100),
    seasonId: z.string().min(1).max(100),
    phase: phaseValidator
}).strict();

export const getRemoveTeamMemberValidator = z.object({
    userid: z.string().min(1).max(100),
    teamid: z.string().min(1).max(100)

}).strict()