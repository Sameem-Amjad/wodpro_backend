import User from "../../models/user.model.js";

/**
 * @description This function is used to update the user by ID.
 * @param {string} userId - The ID of the user to be updated.
 * @param {object} updateData - The data to be used for updating the user.
 * @returns {object} - The updated user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const updateUserById = async (userId, updateData) => {
  return await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  );
};
