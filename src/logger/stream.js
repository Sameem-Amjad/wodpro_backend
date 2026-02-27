// src/logger/stream.js
import logger from "./index.js";

export const stream = {
  write: (message) => {
    logger.info(message.trim());
  },
};
