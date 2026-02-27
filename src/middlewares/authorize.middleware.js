import status from "http-status";
import ResponseHandler from "../utils/common/ResponseHandler.js";
import { commonResponses } from "../utils/common/responseMessages.js";

/*
 * Middleware to authorize requests based on user roles.
 * @param {...string} allowedRoles - The roles allowed to access the route.
 * @returns {function} A middleware function that checks user roles.
 */
export const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    const userRole = req.user?.role; // Assuming the user role is stored in req.user.type

    if (!userRole || !allowedRoles.includes(userRole)) {
      return ResponseHandler.fail(
        res,
        commonResponses.fail.UNAUTHORIZED,
        status.FORBIDDEN
      );
    }

    next();
  };
