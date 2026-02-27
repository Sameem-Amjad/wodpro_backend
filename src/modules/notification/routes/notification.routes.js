import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { handleCreateNotifications, handleGetNotifications, handleMarkAllAsRead, handleUnreadCount, handleSendNotificationToUsers, handleSendEmailNotificationToUsers, sendSimpleNotificationToAllUsers } from "../controller/notifications.controller.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { getWorkoutNotificationValidator, notificationValidator } from "../validator/notification.validator.js";

const router = express.Router();

router.post(
    Paths.Notification.Index,
    asyncHandler(authenticate),
    asyncHandler(handleCreateNotifications)
);

router.get(
    Paths.Notification.Index,
    asyncHandler(authenticate),
    asyncHandler(handleGetNotifications)
);

router.post(
    Paths.Notification.MarkAllAsRead,
    asyncHandler(authenticate),
    asyncHandler(handleMarkAllAsRead)
)

router.get(
    Paths.Notification.UnreadCount,
    asyncHandler(authenticate),
    asyncHandler(handleUnreadCount)
)

router.post(
    `${Paths.Admin.Base}${Paths.Notification.WorkOutSubmissionNotification}`,
    asyncHandler(authenticate),
    validate(getWorkoutNotificationValidator),
    asyncHandler(handleSendNotificationToUsers)
)

router.post(
    `${Paths.Admin.Base}${Paths.Notification.WorkOutSubmissionEmailNotification}`,
    asyncHandler(authenticate),
    validate(getWorkoutNotificationValidator),
    asyncHandler(handleSendEmailNotificationToUsers)
)

router.post(
    `${Paths.Admin.Base}${Paths.Notification.SendToAllUsers}`,
    asyncHandler(authenticate),
    validate(notificationValidator),
    asyncHandler(sendSimpleNotificationToAllUsers)
)
export default router;