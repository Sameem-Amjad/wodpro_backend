import { SendMessageCommand } from "@aws-sdk/client-sqs";
import { getSQSClient } from "../../configs/sqs.config.js";
import ENV from "../../constants/ENV.js";

export const sendEmailToQueue = async (emailData) => {
  const sqsClient = getSQSClient();

  const command = new SendMessageCommand({
    QueueUrl: ENV.SQS.EMAIL_QUEUE_URL,
    MessageBody: JSON.stringify(emailData),
  });

  await sqsClient.send(command);
};
