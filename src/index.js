import "./utils/configs/setupEnv.js";
import logger from "./logger/index.js";
import server from "./server.js";
import ENV from "./constants/ENV.js";
import { connectDB, disconnectDB } from "./configs/db.config.js";
import { listenChallengeResultChanges } from "./listeners/challengeResult.listener.js";
import { setupSocketServer } from "./configs/socket.config.js";
import { migrateEmails } from "./migration/emails.migrates.js";

const port = ENV.Port || 3000;

// Enhanced error handlers
process.on('uncaughtException', (error) => {
  logger?.error('Uncaught Exception - Server will exit', error);

  // Give logger time to flush before exit
  setTimeout(() => {
    console.error('💥 Uncaught Exception:', error);
    process.exit(1);
  }, 2000); // 2 seconds for logs to flush
});

process.on('unhandledRejection', (reason, promise) => {
  const error = reason instanceof Error ? reason : new Error(String(reason));
  logger.error('Unhandled Promise Rejection - Server will exit', error);

  setTimeout(() => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  }, 2000);
});

// Graceful shutdown handler
const shutdown = async (signal) => {
  try {
    logger.info(`Received ${signal} - Shutting down server gracefully...`, {
      signal,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage()
    });

    await disconnectDB();
    server.close(() => {
      logger.info("Server closed gracefully.");
      process.exit(0);
    });

    // Force exit after 10 seconds
    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10000);

  } catch (error) {
    logger.error("Error during graceful shutdown", error);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Start server only after successful DB connection
(async () => {
  try {
    logger.info("Starting server initialization...");

    await connectDB();
    logger.info("Database connected successfully");

    // listenChallengeResultChanges();
    logger.info("Challenge result listeners initialized");

    // await migrateEmails();
    const app = setupSocketServer(server);
    logger.info("Socket server configured");

    app.listen(port, () => {
      logger.info(`🚀 Server is running on port ${port}`, {
        environment: ENV.NODE_ENV || 'development',
        nodeVersion: process.version,
        processId: process.pid
      });
    });

  } catch (err) {
    logger.error("Failed to start server", err);
    process.exit(1);
  }
})();