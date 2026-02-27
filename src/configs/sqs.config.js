// utils/sqsClient.js  (or wherever you keep shared AWS helpers)
import { SQSClient } from "@aws-sdk/client-sqs";
import ENV from "../constants/ENV.js";

let sqsInstance = null;

/**
 * Lazily creates (and reuses) a single SQSClient.
 *
 * @returns {SQSClient}
 */
export const getSQSClient = () => {
  if (!sqsInstance) {
    sqsInstance = new SQSClient({
      region: ENV.AWS.Region || "us-east-1",
      credentials: {
        accessKeyId: ENV.AWS.Key,
        secretAccessKey: ENV.AWS.Secret,
      },
    });
  }
  return sqsInstance;
};
