import Notification from "../../models/notification.model.js";


export const createNotification = async (data) => {
    const notification = new Notification(data);
    await notification.save();
    return notification;
};

export const getNotifications = async (filter) => {
    const notifications = await Notification.find(filter).select("title message type createdAt isRead");
    return notifications;
};

export const markAllNotificationsAsRead = async ({ userId }) => {
    const result = await Notification.updateMany({ userId }, { isRead: true });
    return result;
};

export const getUnreadNotificationCount = async ({ userId }) => {
    const count = await Notification.countDocuments({ userId, isRead: false });
    return count;
}; 