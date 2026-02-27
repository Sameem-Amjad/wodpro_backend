// utils/socket.js

import { commonResponses } from "../responseMessages.js";

let io = null;

export const setIO = (ioInstance) => {
  io = ioInstance;
};

export const getIO = () => {
  if (!io) {
    throw new Error({
      message: commonResponses.fail.SOCKET_NOT_INITIALIZED,
      status: 500,
    });
  }
  return io;
};
