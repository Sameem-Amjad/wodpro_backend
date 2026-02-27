import mongoose from "mongoose";
import ENV from "../constants/ENV.js";
import logger from "../logger/index.js";

const MONGO_URI = ENV.MongoURI || "mongodb://localhost:27017/mydatabase";
const RETRY_DELAY = 5000; // 5 seconds

/**
 * Connect to MongoDB with retry logic
 */
const connectDB = async (retries = 5) => {
  try {
    await mongoose.connect(MONGO_URI);
    logger.info(MONGO_URI);
    logger.info("MongoDB connected successfully");
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);

    if (retries > 0) {
      logger.warn(
        `Retrying MongoDB connection in ${RETRY_DELAY / 1000
        }s... (${retries} retries left)`
      );
      setTimeout(() => connectDB(retries - 1), RETRY_DELAY);
    } else {
      logger.error(
        "Failed to connect to MongoDB after multiple retries. Exiting..."
      );
      process.exit(1);
    }
  }
};

/**
 * Graceful shutdown
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected");
  } catch (error) {
    logger.error("Error disconnecting MongoDB:", error.message);
  }
};

export { connectDB, disconnectDB };
