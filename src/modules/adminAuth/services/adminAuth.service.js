import status from "http-status";
import {
  createAdmin,
  deleteAdminById,
  getAdminByEmail,
  getAllAdminsFromDB,
} from "../../../repositories/admin/adminAuth.repositories.js";
import { responseMessages } from "../responses/responseMessages.js";
import { hashPassword } from "../../../utils/common/password.utils.js";
import { generateToken } from "../../../utils/common/jwt.utils.js";

/**
 * * Service to create a new admin
 * * @param {string} email - Admin's email
 * * @param {string} password - Admin's password
 * * @param {string} role - Admin's role (superAdmin or admin)
 * * @param {string} fullName - Admin's full name
 * * @returns {Promise<Object>} - The newly created admin object
 */
export const adminSignup = async (email, password, role, fullName) => {
  const existingAdmin = await getAdminByEmail(email);

  if (existingAdmin) {
    const error = new Error(responseMessages.fail.EMAIL_ALREADY_REGISTERED);
    error.status = status.CONFLICT;
    throw error;
  }

  const hashedPassword = await hashPassword(password);

  const newAdmin = await createAdmin({
    email,
    password: hashedPassword,
    role,
    fullName,
  });

  return newAdmin.getPublicData();
};

/**
 * * Service to login an admin
 * * @param {string} email - Admin's email
 * * @param {string} password - Admin's password
 * * @returns {Promise<Object>} - The logged-in admin object with token
 */
export const adminLogin = async (email, password) => {
  const existingAdmin = await getAdminByEmail(email, true);

  if (!existingAdmin) {
    const error = new Error(responseMessages.fail.ADMIN_NOT_FOUND);
    error.status = status.BAD_REQUEST;
    throw error;
  }

  const isPasswordValid = await existingAdmin.comparePassword(password);

  if (!isPasswordValid) {
    const error = new Error(responseMessages.fail.INVALID_PASSWORD);
    error.status = status.UNAUTHORIZED;
    throw error;
  }

  const tokenPayload = {
    id: existingAdmin.id,
    role: existingAdmin.role,
    type: "admin",
  };

  const token = generateToken(tokenPayload);

  return {
    ...existingAdmin.getPublicData(),
    token,
  };
};

/**
 * * Service to get all admins
 * * @returns {Promise<Array>} - Array of all admins
 */
export const getAllAdmins = async () => {
  return await getAllAdminsFromDB();
};

/**
 * * * Service to delete an admin by ID
 * * @param {string} adminId - Admin's ID to be deleted
 * * @returns {Promise<boolean>} - True if admin is deleted successfully
 * */
export const deleteAdmin = async (adminId) => {
  const admin = await deleteAdminById(adminId);

  if (!admin) {
    const error = new Error(responseMessages.fail.ADMIN_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  return true;
};
