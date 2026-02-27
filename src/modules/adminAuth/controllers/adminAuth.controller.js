import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/responseMessages.js";
import {
  adminLogin,
  adminSignup,
  deleteAdmin,
  getAllAdmins,
} from "../services/adminAuth.service.js";

/**
 * Handler for admin signup
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @return {Object} - The response object
 */
export const adminSignupHandler = async (req, res) => {
  try {
    const { email, password, role, fullName } = req.body;
    const result = await adminSignup(email, password, role, fullName);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.ADMIN_REGISTERED,
      status.CREATED
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Handler for admin login
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @return {Object} - The response object
 */
export const adminLoginHandler = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await adminLogin(email, password);
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.ADMIN_LOGGED_IN,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Handler for getting all admins
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @return {Object} - The response object
 */
export const handleGetAllAdmins = async (req, res) => {
  try {
    const admins = await getAllAdmins();
    return ResponseHandler.success(
      res,
      admins,
      responseMessages.success.ADMINS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

/**
 * Handler for deleting an admin
 * @param {Object} req - The request object
 * @param {Object} res - The response object
 * @return {Object} - The response object
 */
export const handleDeleteAdmin = async (req, res) => {
  try {
    const { adminId } = req.body;
    const result = await deleteAdmin(adminId);
    return ResponseHandler.success(
      res,
      {},
      responseMessages.success.ADMIN_DELETED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
