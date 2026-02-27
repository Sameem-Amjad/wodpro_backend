import User from "../../models/user.model.js";

/**
 * @description This function is used to update the user's password.
 * @param {object} user - The user object to be updated.
 * @param {string} newPassword - The new password to be set.
 * @return {object} - The updated user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const updateUserPassword = (user, newPassword) => {
  return user.updateOne(
    { password: newPassword },
    { new: true, runValidators: true }
  );
};
