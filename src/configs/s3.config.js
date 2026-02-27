import { S3Client } from "@aws-sdk/client-s3";
import ENV from "../constants/ENV.js";

let s3Instance = null;

export const getS3Client = () => {
  if (!s3Instance) {
    s3Instance = new S3Client({
      region: ENV.AWS.Region || "us-east-1",
      credentials: {
        accessKeyId: ENV.AWS.Key,
        secretAccessKey: ENV.AWS.Secret,
      },
    });
  }

  return s3Instance;
};
