import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { createNotificationService, getNotificationService, getUnreadNotificationCountService, markAllNotificationsAsReadService, sendNotificationToUsersThatSubmittedWorkoutsService, sendNotificationToAllUsers } from "../service/notifications.service.js";
import { responseMessages } from "../response/notifications.response.js";

export const handleCreateNotifications = async (req, res) => {
    try {
        const { user } = req;
        const result = await createNotificationService({ userId: user._id, ...req.body });
        return ResponseHandler.success(
            res,
            {},
            responseMessages.success.NOTIFICATION_CREATED,
            status.CREATED
        );
    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
};

export const handleGetNotifications = async (req, res) => {
    try {
        const { user } = req;
        const result = await getNotificationService({ userId: user._id });
        if (result && result.length === 0) {
            return ResponseHandler.success(
                res,
                { notifications: [] },
                responseMessages.success.NO_NOTIFICATIONS,
                status.OK
            );
        }
        return ResponseHandler.success(
            res,
            { notifications: result },
            responseMessages.success.NOTIFICATION_FETCHED,
            status.OK
        );
    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
};

export const handleMarkAllAsRead = async (req, res) => {
    try {
        const { user } = req;
        const result = await markAllNotificationsAsReadService({ userId: user._id });
        return ResponseHandler.success(
            res,
            {},
            responseMessages.success.NOTIFICATION_MARKED_AS_READ,
            status.OK
        );
    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
};

export const handleUnreadCount = async (req, res) => {
    try {
        const { user } = req;
        const result = await getUnreadNotificationCountService({ userId: user._id });
        return ResponseHandler.success(
            res,
            { count: result },
            responseMessages.success.UNREAD_NOTIFICATION_COUNT_FETCHED,
            status.OK
        );

    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
}

export const handleSendNotificationToUsers = async (req, res) => {
    try {
        let { workoutId, message, title, complete } = req.body;
        const result = await sendNotificationToUsersThatSubmittedWorkoutsService({ workoutId, message, title, complete, isEmail: false });
        return ResponseHandler.success(
            res,
            result,
            responseMessages.success.NOTIFICATION_SENT,
            status.OK
        );
    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
};

export const handleSendEmailNotificationToUsers = async (req, res) => {
    try {
        let { workoutId, message, title, complete } = req.body;
        const result = await sendNotificationToUsersThatSubmittedWorkoutsService({ workoutId, message, title, complete, isEmail: true });
        return ResponseHandler.success(
            res,
            result,
            responseMessages.success.NOTIFICATION_SENT,
            status.OK
        );
    }
    catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
}

export const sendSimpleNotificationToAllUsers = async (req, res) => {
    try {
        let { emails, title, message, isEmail, userIds } = req.body;
        let result;
        if (isEmail) {
            result = await sendNotificationToAllUsers({ emails: emails, title, message, isEmail: true, userIds: [] });
        } else {
            result = await sendNotificationToAllUsers({ emails: [], title, message, isEmail: false, userIds: userIds });
        }
        return ResponseHandler.success(
            res,
            result,
            responseMessages.success.NOTIFICATION_SENT,
            status.OK
        );
    } catch (error) {
        return ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
            status.INTERNAL_SERVER_ERROR
        );
    }
}
