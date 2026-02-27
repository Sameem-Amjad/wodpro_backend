import express from "express";
import Paths from "../../../constants/Paths.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { adminSignupValidator } from "../validators/adminSignup.validator.js";
import {
  adminLoginHandler,
  adminSignupHandler,
  handleDeleteAdmin,
  handleGetAllAdmins,
} from "../controllers/adminAuth.controller.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { adminLoginValidator } from "../validators/adminLogin.validator.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { deleteAdminValidator } from "../validators/primitive.validator.js";

const router = express.Router();

/**
 * Test route for admin authentication module
 * @route GET /api/adminAuth/test
 */
router.get(Paths.AdminAuth.Test, (req, res) => {
  res.status(200).json({ message: "Auth route is working" });
});

/**
 * Route for creating super admin
 * @route POST /api/adminAuth/create-super-admin
 * @access Public
 * @param {string} email - Admin's email
 * @param {string} password - Admin's password
 * @param {string} fullName - Admin's full name
 * @param {string} role - Admin's role (superAdmin)
 */
router.post(
  Paths.AdminAuth.CreateSuperAdmin,
  validate(adminSignupValidator),
  asyncHandler(adminSignupHandler)
);

/**
 * Route for creating admin
 * @route POST /api/adminAuth/create-admin
 * @access Private (superAdmin only)
 * @param {string} email - Admin's email
 * @param {string} password - Admin's password
 * @param {string} fullName - Admin's full name
 * @param {string} role - Admin's role (admin)
 */
router.post(
  Paths.AdminAuth.CreateAdmin,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(adminSignupValidator),
  asyncHandler(adminSignupHandler)
);

/**
 * Route for login admin
 * @route POST /api/adminAuth/login
 * @access Public
 * @param {string} email - Admin's email
 * @param {string} password - Admin's password
 */
router.post(
  Paths.AdminAuth.Login,
  validate(adminLoginValidator),
  asyncHandler(adminLoginHandler)
);

/**
 * Route for getting all admins
 * @route GET /api/adminAuth/get-all-admins
 * @access Private (superAdmin only)
 */
router.get(
  Paths.AdminAuth.GetAllAdmins,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  asyncHandler(handleGetAllAdmins)
);

/**
 * Route for deleting admin
 * @route DELETE /api/adminAuth/delete-admin
 * @access Private (superAdmin only)
 * @param {string} adminId - Admin's ID to be deleted
 */
router.delete(
  Paths.AdminAuth.DeleteAdmin,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(deleteAdminValidator),
  asyncHandler(handleDeleteAdmin)
);

export default router;
