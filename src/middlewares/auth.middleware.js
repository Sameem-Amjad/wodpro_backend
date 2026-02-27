import status from "http-status";
import ResponseHandler from "../utils/common/ResponseHandler.js";
import { verifyToken } from "../utils/common/jwt.utils.js";
import { commonResponses } from "../utils/common/responseMessages.js";
import { findUserById } from "../repositories/user/user.repository.js";
import { findAdminById } from "../repositories/admin/adminAuth.repositories.js";

/*
 * Middleware to authenticate requests using JWT.
 * @param {object} req - The Express request object.
 * @param {object} res - The Express response object.
 * @param {function} next - The next middleware function.
 */
export const authenticate = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return ResponseHandler.fail(
      res,
      commonResponses.fail.NO_TOKEN_PROVIDED,
      status.UNAUTHORIZED
    );
  }

  try {
    const decoded = verifyToken(token);
    const { id, type } = decoded;

    if (type === "user") {
      const existingUser = await findUserById(id);
      if (!existingUser) {
        const error = new Error(commonResponses.fail.USER_NOT_FOUND);
        error.status = status.UNAUTHORIZED;
        throw error;
      }
      req.user = existingUser; // Attach user to request object
    }

    if (type === "admin") {
      const existingAdmin = await findAdminById(id);

      if (!existingAdmin) {
        const error = new Error(commonResponses.fail.ADMIN_NOT_FOUND);
        error.status = status.UNAUTHORIZED;
        throw error;
      }
      req.user = existingAdmin; // Attach admin to request object
    }


    next();
  } catch (error) {
    ResponseHandler.fail(
      res,
      error.message || commonResponses.fail.INVALID_TOKEN,
      error.status || status.UNAUTHORIZED
    );
  }
};
