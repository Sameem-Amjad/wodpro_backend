import status from "http-status";
import ResponseHandler from "../utils/common/ResponseHandler.js";
import { commonResponses } from "../utils/common/responseMessages.js";
import { getUserByReferralCode } from "../repositories/user/userReferral.repository.js";
import { findUsersReferredBy } from "../repositories/referral/referral.repository.js";

/*
 * Middleware to validate request data using zod Schema.
 * @param {object} schema - The zod vlaidation schema.
 * @returns {function} A middleware function that validates the request data.
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = {};

    result.error.errors.forEach((err) => {
      let current = errors;
      const pathArray = err.path;

      // Loop through all path segments except the last
      for (let i = 0; i < pathArray.length - 1; i++) {
        const key = pathArray[i];
        if (!current[key]) current[key] = {};
        current = current[key];
      }

      // Assign the error message to the final key
      current[pathArray[pathArray.length - 1]] = err.message;
    });
    return ResponseHandler.fail(
      res,
      errors["undefined"] === "Participation for this category is closed" ? commonResponses.fail.Closed_Participation_Category : errors["category"] === "participation for this category is closed" ? commonResponses.fail.Closed_Participation_Category : commonResponses.fail.VALIDATION_ERROR,
      status.BAD_REQUEST,
      errors
    );
  }

  if (result.success) {
    req.body = result.data; // Assign the validated data back to req.body
  }

  next();
};

export const categoryValidate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = {};

    result.error.errors.forEach((err) => {
      let current = errors;
      const pathArray = err.path;

      // Loop through all path segments except the last
      for (let i = 0; i < pathArray.length - 1; i++) {
        const key = pathArray[i];
        if (!current[key]) current[key] = {};
        current = current[key];
      }

      // Assign the error message to the final key
      current[pathArray[pathArray.length - 1]] = err.message;
    });

    return ResponseHandler.fail(
      res,
      commonResponses.fail.Closed_Participation_Category,
      status.BAD_REQUEST,
      errors
    );
  }

  if (result.success) {
    req.body = result.data; // Assign the validated data back to req.body
  }

  next();
};


export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    const errors = {};

    result.error.errors.forEach((err) => {
      let current = errors;
      const pathArray = err.path;

      // Loop through all path segments except the last
      for (let i = 0; i < pathArray.length - 1; i++) {
        const key = pathArray[i];
        if (!current[key]) current[key] = {};
        current = current[key];
      }

      // Assign the error message to the final key
      current[pathArray[pathArray.length - 1]] = err.message;
    });

    return ResponseHandler.fail(
      res,
      commonResponses.fail.VALIDATION_ERROR,
      status.BAD_REQUEST,
      errors
    );
  }

  if (result.success) {
    req.query = result.data; // Assign the validated data back to req.query
  }
  next();
};

export const validateParam = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);

  if (!result.success) {
    const errors = {};

    result.error.errors.forEach((err) => {
      let current = errors;
      const pathArray = err.path;

      // Loop through all path segments except the last
      for (let i = 0; i < pathArray.length - 1; i++) {
        const key = pathArray[i];
        if (!current[key]) current[key] = {};
        current = current[key];
      }

      // Assign the error message to the final key
      current[pathArray[pathArray.length - 1]] = err.message;
    });

    return ResponseHandler.fail(
      res,
      commonResponses.fail.VALIDATION_ERROR,
      status.BAD_REQUEST,
      errors
    );
  }

  if (result.success) {
    req.query = result.data; // Assign the validated data back to req.query
  }
  next();
};

/*
 * Middleware to validate the presence of required files in the request.
 * @param {Array} requiredFields - An array of field names that are required to be present in the request files.
 * @returns {function} A middleware function that checks for the presence of required files.
 * @throws {Error} If any required file is missing, it sends a response with a validation error message.
 */
export const validateFilePresence =
  (requiredFields = []) =>
    (req, res, next) => {
      const missingFiles = [];

      for (const fieldName of requiredFields) {
        const files = req.files?.[fieldName];
        if (!files || files.length === 0) {
          missingFiles.push(fieldName);
        }
      }

      if (missingFiles.length > 0) {
        const errors = {};
        missingFiles.forEach((field) => {
          errors[field] = `Missing required file: ${field}`;
        });
        return ResponseHandler.fail(
          res,
          commonResponses.fail.VALIDATION_ERROR,
          status.BAD_REQUEST,
          errors
        );
      }

      next();
    };

export const validateReferralCode = async (req, res, next) => {
  const { referralCode } = req.body;
  if (referralCode) {
    const referredBy = await getUserByReferralCode(referralCode);

    req.referredBy = referredBy;

    if (!referredBy) {
      return ResponseHandler.fail(
        res,
        commonResponses.fail.VALIDATION_ERROR,
        status.BAD_REQUEST,
        { referralCode: commonResponses.fail.INVALID_REFERRAL_CODE }
      );
    }

    const { userId } = req.user;

    if (referredBy && referredBy.id === userId) {
      return ResponseHandler.fail(
        res,
        commonResponses.fail.VALIDATION_ERROR,
        status.BAD_REQUEST,
        { referralCode: commonResponses.fail.REFERRAL_CODE_SELF }
      );
    }

    const referredUsers = await findUsersReferredBy(referredBy.id);

    if (referredUsers.length >= 5) {
      return ResponseHandler.fail(
        res,
        commonResponses.fail.VALIDATION_ERROR,
        status.BAD_REQUEST,
        { referralCode: commonResponses.fail.REFERRAL_CODE_LIMIT_EXCEEDED }
      );
    }
  }
  next();
};
