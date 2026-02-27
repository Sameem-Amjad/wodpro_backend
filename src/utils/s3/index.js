import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import multer from "multer";
import multerS3 from "multer-s3";
import { DEFAULT_UPLOAD_OPTIONS } from "./uploadPaths.config.js";
import { ACL } from "../common/enums.js";
import ENV from "../../constants/ENV.js";
import { getS3Client } from "../../configs/s3.config.js";
import { commonResponses } from "../common/responseMessages.js";
import status from "http-status";
import { ALLOWED_MIME_TYPES } from "../../constants/common.js";

const s3Client = getS3Client();

// Allowed file types

// File filter
const imageFileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error(commonResponses.fail.INVALID_FILE_TYPE);
    err.status = status.BAD_REQUEST;
    cb(err, false);
  }
};

/**
 * Enhanced upload interceptor that handles multiple fields
 * @param {Array} fieldsConfig - Array of field configurations
 * @param {Object} options - Global options
 */
export const uploadInterceptor = (fieldsConfig, options = {}) => {
  // Create storage configuration
  const storage = multerS3({
    s3: s3Client,
    bucket: ENV.AWS.BucketName,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => cb(null, { originalName: file.originalname }),
    key: (req, file, cb) => {
      // Find the field config for this file
      const fieldConfig =
        fieldsConfig.find((f) => f.fieldName === file.fieldname) || {};

      const isPublic =
        fieldConfig.isPublic ??
        options.isPublic ??
        DEFAULT_UPLOAD_OPTIONS.isPublic;
      const path = fieldConfig.path ?? options.path ?? "uploads";

      const folder = isPublic ? ACL.PUBLIC : ACL.PRIVATE;
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const filename = `${folder}/${path}/${uniqueSuffix}-${file.originalname}`;
      cb(null, filename);
    },
  });

  const upload = multer({
    storage: storage,
    fileFilter: imageFileFilter,
    limits: {
      fileSize:
        (options.fileSizeMB ?? DEFAULT_UPLOAD_OPTIONS.fileSizeMB) * 1024 * 1024,
      files: options.maxFiles ?? DEFAULT_UPLOAD_OPTIONS.maxFiles, // Global files limit
    },
  });

  // Convert fieldsConfig to multer fields format
  const multerFields = fieldsConfig.map((field) => ({
    name: field.fieldName,
    maxCount: field.maxCount ?? DEFAULT_UPLOAD_OPTIONS.maxCount,
  }));

  return upload.fields(multerFields);
};

/**
 * Generate signed URL for private files
 * @param {string} path - The full S3 path (e.g., 'private/users/profile-pictures/filename.jpg')
 * @param {number} expiresIn - URL expiry in seconds (default: 1 hour)
 */
export const generateSignedUrl = async (path, expiresIn = 36000) => {
  if (!path) throw new Error("Path is required");

  try {
    const command = new PutObjectCommand({
      Bucket: ENV.AWS.BucketName,
      Key: path,
      ContentType: "video/mp4",
    });

    return await getSignedUrl(s3Client, command, { expiresIn });
  } catch (error) {
    console.error("Error generating signed URL:", error);
    throw new Error("Failed to generate access URL");
  }
};

/**
 * Get public URL (for public files)
 * @param {string} path - The full S3 path
 */
export const getPublicUrl = (path) => {
  if (!path) return null;
  return `https://${ENV.AWS.BucketName}.s3.amazonaws.com/${path}`;
};
/**
 * Delete file from S3
 * @param {string} key - S3 object key
 */
export const deleteFile = async (key) => {
  if (!key) return;

  try {
    const command = new DeleteObjectCommand({
      Bucket: ENV.AWS.BucketName,
      Key: key,
    });
    await s3Client.send(command);
  } catch (error) {
    console.error("Error deleting file:", error);
    throw error;
  }
};
