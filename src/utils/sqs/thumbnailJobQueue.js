import { SendMessageCommand } from "@aws-sdk/client-sqs";
import { getSQSClient } from "../../configs/sqs.config.js";
import ENV from "../../constants/ENV.js";

export const generateThumbnailJob = async (videoURL) => {
  const sqsClient = getSQSClient();

  const command = new SendMessageCommand({
    QueueUrl: ENV.SQS.VIDEOS_THUMBNAILS_QUEUE_URL,
    MessageBody: JSON.stringify({
      videoUrl: videoURL,
    }),
  });

  await sqsClient.send(command);
};
