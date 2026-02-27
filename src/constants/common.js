import { getPublicUrl } from "../utils/s3/index.js";

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

export const DEFAULT_IMAGES = {
  LOGO: getPublicUrl("assets/defaults/logo.png"),
  AVATAR: getPublicUrl("assets/defaults/user.png"),
};

export const WEB_APP_URL = "https://wodproleague.es";

export const CURRENCY = "EUR";
export const SERVICE_FEE = 10 / 100; // 10% service fee

export const VIDEO_THUMBNAIL = {
  TIMESTAMP: 5, // default timestamp for video thumbnail generation
  OUTPUT_DIR: "./thumbnails", // default output directory for thumbnails
};
