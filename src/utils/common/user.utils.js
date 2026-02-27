import status from "http-status";
import { findUserById } from "../../repositories/user/user.repository.js";
import { commonResponses } from "./responseMessages.js";

export const getUser = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    const error = new Error(commonResponses.fail.USER_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  return user;
};
