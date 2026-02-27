import { ALLOWED_MIME_TYPES } from "../../constants/common.js";

export const commonResponses = {
  success: {
    OPERATION_SUCCESSFUL: "Operation completed successfully.",
    DATA_FETCHED: "Data fetched successfully.",
  },
  fail: {
    USER_NOT_FOUND: "User not found.",
    INTERNAL_SERVER_ERROR: "Internal server error.",
    VALIDATION_ERROR: "Validation failed.",
    UNAUTHORIZED: "You are not authorized to access this route.",
    ACCESS_DENIED: "Access denied.",
    INVALID_TOKEN: "Invalid token.",
    NO_TOKEN_PROVIDED: "No token provided.",
    ROUTE_NOT_FOUND: "The requested route does not exist.",
    INVALID_FILE_TYPE: `Invalid file type. Only ${ALLOWED_MIME_TYPES.join(
      ", "
    )} are allowed`,
    INVALID_REFERRAL_CODE: "Invalid referral code.",
    REFERRAL_CODE_SELF: "You cannot use your own referral code.",
    REFERRAL_CODE_LIMIT_EXCEEDED: "Referral limit exceeded.",
    REFERRAL_ALREADY_EXISTS: "Referral already exists for this user.",
    ADMIN_NOT_FOUND: "Admin not found.",
    EXERCISE_ALREADY_EXISTS: "Exercise already exists.",
    AUTHENTICATION_TOKEN_MISSING: "Authentication token missing",
    SOCKET_NOT_INITIALIZED: "Socket connection not initialized.",
    Closed_Participation_Category: "participation for this category has been closed",
  },
};
