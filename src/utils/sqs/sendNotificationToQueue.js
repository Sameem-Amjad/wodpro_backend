import { SendMessageCommand } from "@aws-sdk/client-sqs";
import { getSQSClient } from "../../configs/sqs.config.js";
import ENV from "../../constants/ENV.js";

export const sendNotificationToQueue = async (notificationData) => {
  const sqsClient = getSQSClient();

  const command = new SendMessageCommand({
    QueueUrl: ENV.SQS.NOTIFICATION_QUEUE_URL,
    MessageBody: JSON.stringify(notificationData),
  });

  await sqsClient.send(command);
};
