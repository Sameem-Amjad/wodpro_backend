// utils/env.js
import { z } from "zod";

// Enum of environments (can be moved to a constants file if needed)
const NodeEnvs = ["development", "production", "staging", "qa"];

// Define the schema
const envSchema = z.object({
  NODE_ENV: z.enum(NodeEnvs),
  PORT: z
    .string()
    .transform(Number)
    .refine((val) => !isNaN(val), {
      message: "PORT must be a valid number",
    }),
  MongoURI: z.string(),
  AWS_BUCKET_NAME: z.string(),
  AWS_KEY: z.string(),
  AWS_LOGS_BUCKET_NAME: z.string(),
  AWS_SECRET: z.string(),
  AWS_REGION: z.string(),
  SMTP_HOST: z.string(),
  SMTP_PORT: z.string(),
  SMTP_USER: z.string(),
  SMTP_FROM: z.string(),
  SMTP_PASSWORD: z.string(),
  SMTP_FROM: z.string(),
  SMTP_SECURE: z.string().refine((val) => val === "true" || val === "false", {
    message: "SMTP_SECURE must be 'true' or 'false'",
  }),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string(),
  ADMIN_MAIL: z.string().email(),
  WEB_GOOGLE_CLIENT_ID: z.string(),
  IOS_GOOGLE_CLIENT_ID: z.string(),
  ANDROID_GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  STRIPE_SECRET_KEY_TEST: z.string(),
  EMAIL_QUEUE_URL: z.string().url(),
  // New fields for OneSignal
  ONE_SIGNAL_APP_ID: z.string(),
  ONE_SIGNAL_API_KEY: z.string(),
  ONE_SIGNAL_API_URL: z.string().url(),
  NOTIFICATION_QUEUE_URL: z.string().url(),
  VIDEOS_THUMBNAILS_QUEUE_URL: z.string().url(),
  BANK_ENCRYPTION_KEY: z.string(),
  IV_STRING: z.string(),
});

// Validate process.env
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.format());
  process.exit(1);
}

const ENV = {
  NodeEnv: parsed.data.NODE_ENV,
  Port: parsed.data.PORT,
  MongoURI: parsed.data.MongoURI,
  AdminMail: parsed.data.ADMIN_MAIL,
  AWS: {
    BucketName: parsed.data.AWS_BUCKET_NAME,
    Key: parsed.data.AWS_KEY,
    Secret: parsed.data.AWS_SECRET,
    Region: parsed.data.AWS_REGION,
    LogsBucketName: parsed.data.AWS_LOGS_BUCKET_NAME,
  },
  SMTP: {
    Host: parsed.data.SMTP_HOST,
    Port: parsed.data.SMTP_PORT,
    User: parsed.data.SMTP_USER,
    Password: parsed.data.SMTP_PASSWORD,
    FROM: parsed.data.SMTP_FROM,
    Secure: parsed.data.SMTP_SECURE,
    SMTP_FROM: parsed.data.SMTP_FROM,
  },
  JWT: {
    Secret: parsed.data.JWT_SECRET,
    ExpiresIn: parsed.data.JWT_EXPIRES_IN,
  },
  Google: {
    WebClientId: parsed.data.WEB_GOOGLE_CLIENT_ID,
    AndroidClientId: parsed.data.ANDROID_GOOGLE_CLIENT_ID,
    IOSClientId: parsed.data.IOS_GOOGLE_CLIENT_ID,
    ClientSecret: parsed.data.GOOGLE_CLIENT_SECRET,
  },
  Stripe: {
    SecretKeyTest: parsed.data.STRIPE_SECRET_KEY_TEST,
  },
  SQS: {
    EMAIL_QUEUE_URL: parsed.data.EMAIL_QUEUE_URL,
    NOTIFICATION_QUEUE_URL: parsed.data.NOTIFICATION_QUEUE_URL,
    VIDEOS_THUMBNAILS_QUEUE_URL: parsed.data.VIDEOS_THUMBNAILS_QUEUE_URL,
  },
  OneSignal: {
    AppId: parsed.data.ONE_SIGNAL_APP_ID,
    ApiKey: parsed.data.ONE_SIGNAL_API_KEY,
    ApiUrl: parsed.data.ONE_SIGNAL_API_URL,
  },
  BankEncryption: {
    Key: parsed.data.BANK_ENCRYPTION_KEY,
    Iv: parsed.data.IV_STRING,
  }
};

export default ENV;
