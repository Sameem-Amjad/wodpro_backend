import { createNotification, getNotifications, getUnreadNotificationCount, markAllNotificationsAsRead } from "../../../repositories/notifications/notifications.repositories.js";
import status from "http-status";
import { responseMessages } from "../response/notifications.response.js";
import { getAllSubmissionsForWorkout } from "../../../repositories/workout/workoutSubmission.repository.js";
import { PARTICIPATION_CATEGORIES } from "../../../constants/enums.js";
import { getWorkoutUnSubmittedUsers } from "../../workout/services/workout.services.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";
import { sendEmail } from "../../../services/email.service.js";
import { workoutReminder } from "../../../templates/emails/workoutReminder.js";
import { getUserByEmail } from "../../../repositories/user/user.repository.js";
import { getWorkoutByIdFromDB } from "../../../repositories/workout/workout.repository.js";
import { workoutConfirmation } from "../../../templates/emails/workoutConfirmation.js";
import { generalInfoTemplate } from "../../../templates/emails/generalTemplate.js";

export const createNotificationService = async (data) => {
    const notification = await createNotification(data);
    if (!notification)
        throw new Error({ message: responseMessages.fail.NOTIFICATION_CREATION_FAILED, statusCode: status.INTERNAL_SERVER_ERROR });
    return notification;
};

export const getNotificationService = async ({ userId }) => {
    const notifications = await getNotifications({ userId });
    return notifications;
};

export const markAllNotificationsAsReadService = async ({ userId }) => {
    const result = await markAllNotificationsAsRead({ userId });
    if (!result)
        throw new Error({ message: responseMessages.fail.NOTIFICATION_MARK_ALL_AS_READ_FAILED, statusCode: status.INTERNAL_SERVER_ERROR });
    return result;
};

export const getUnreadNotificationCountService = async ({ userId }) => {
    const count = await getUnreadNotificationCount({ userId });
    if (count === undefined)
        throw new Error({ message: responseMessages.fail.UNREAD_NOTIFICATION_COUNT_FETCH_FAILED, statusCode: status.INTERNAL_SERVER_ERROR });
    return count;
};

export const sendNotificationToUsersThatSubmittedWorkoutsService = async ({ workoutId, message, title, complete, isEmail }) => {
    let userIds = [];
    let userEmails = [];
    let workoutData = await getWorkoutByIdFromDB(workoutId);
    if (complete) {
        let workoutSubmission = await getAllSubmissionsForWorkout(workoutId);
        workoutSubmission.forEach(submission => {
            if (submission.user) {
                userIds.push(submission.user._id);
                if (isEmail && submission.user.email) {
                    userEmails.push(submission.user.email);
                }
            }
            if (submission.team && submission.team.captain) {
                submission.team.participants.forEach(participant => {
                    if (participant.user && participant.status === "joined" && participant.payment) {
                        userIds.push(participant.user);
                    }
                    if (isEmail && participant.user && participant.user.email && participant.status === "joined" && participant.payment) {
                        userEmails.push(participant.user.email);
                    }
                });
            }
        });

        // userIds = [...new Set(userIds)];
        if (isEmail) {
            for (let userEmail of userEmails) {
                await sendEmail(
                    userEmail,
                    title || "Workout Submission",
                    workoutConfirmation(
                        await getUserByEmail(userEmail)?.then(user => user ? `${user.firstName} ${user.lastName}` : "User"),
                        workoutData ? workoutData.title : "Workout",
                        workoutData ? new Date(workoutData.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
                        title || "Workout Submission",
                        message || "Your workout has been successfully logged. Great job for staying on track!"
                    ),
                    null
                )
            }
        }
        else if (isEmail === false) {
            for (let userId of userIds) {

                await sendNotification(title || "Workout Submission", message, userId.toString(), { workoutId });
                await createNotification({ userId, title: title || "Workout Submission", message, type: "info", notificationType: "workout" });

            }
        }
        return "Notifications sent to participants who submitted the workout.";
    }
    else if (complete === false) {
        let data = await getWorkoutUnSubmittedUsers(workoutId);

        if (isEmail) {
            for (let userEmail of data.nonParticipantsEmails) {
                userEmail ? await sendEmail(userEmail, title || "Workout Submission",
                    workoutReminder(
                        await getUserByEmail(userEmail)?.then(user => user ? `${user.firstName} ${user.lastName}` : "User"),
                        workoutData ? workoutData.title : "Workout",
                        workoutData ? new Date(workoutData.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
                        title || "Workout Submission",
                        message || "Just a friendly reminder to log your progress for today's workout. Don't let your hard work go unrecorded!"
                    ), null) : null;
            }
        } else if (isEmail === false) {
            for (let userId of data.nonParticipantsIds) {
                await sendNotification(title || "Workout Submission", message, userId.toString(), { workoutId });
                await createNotification({ userId, title: title || "Workout Submission", message, type: "info", notificationType: "workout" });

            }
        }
        return "Notifications sent to participants who have not submitted the workout.";
    }
};

export const sendNotificationToAllUsers = async ({ emails, title, message, isEmail, userIds }) => {
    if (isEmail) {
        if (emails && Array.isArray(emails) && emails.length > 0) {

            for (let userEmail of emails) {

                let userName = await getUserByEmail(userEmail).then(user => user ? { firstName: user.firstName, lastName: user.lastName } : { firstName: "User", lastName: "" });

                await sendEmail(
                    userEmail,
                    title || "General Notification",
                    generalInfoTemplate(
                        userName.firstName + " " + userName.lastName,
                        title,
                        message || "This is a general notification.",
                        "Go to App",
                        "#"
                    ),
                    null
                );
            }
        }
        return "Email notifications sent to the provided email addresses.";
    } else {
        if (userIds && Array.isArray(userIds) && userIds.length > 0) {
            for (let userId of userIds) {
                await sendNotification(title || "General Notification", message || "This is a general notification.", userId.toString(), {});
                await createNotification({ userId, title: title || "General Notification", message: message || "This is a general notification.", type: "info", notificationType: "general" });
            }
        }
        return "Push notifications sent to the provided user IDs.";
    }
}