import { sendNotificationToQueue } from "../../utils/sqs/sendNotificationToQueue.js";

export const sendNotification = (title, message, external_id, data) => {
  const notificationData = {
    title: title,
    message: message,
    external_id: external_id,
    data: data,
  };

  try {
    sendNotificationToQueue(notificationData);
    // return await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending notification:", error);
    throw error;
  }
};
