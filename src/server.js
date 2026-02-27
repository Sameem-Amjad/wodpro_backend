import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import morgan from "morgan";
import status from "http-status";
import ResponseHandler from "./utils/common/ResponseHandler.js";
import { commonResponses } from "./utils/common/responseMessages.js";
import { stream } from "./logger/stream.js";
import Paths from "./constants/Paths.js";
import path from "path";
const __dirname = path.resolve();
const app = express();
import cron from "node-cron";
import { updateRanking } from "./modules/ranking/services/ranking.services.js";
import { getActiveSeasonFromDB } from "./repositories/season/season.repository.js";
import { getUsersListFromDB } from "./repositories/user/user.repository.js";
import { sendNotification } from "./services/notifications/oneSignal.notifications.js";
import { checkRankingPoints } from "./repositories/ranking/ranking.repository.js";
import logger from "./logger/index.js";

// Custom morgan format to log the API path
app.use(morgan("combined", { stream }));
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(Paths.Base, routes);
// Add before global error handler
app.use((err, req, res, next) => {
  // Log error with more context
  logger.error('Application Error:', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  next(err);
});

// Run every 24 hours
cron.schedule("0 0 * * *", async () => {
  try {
    logger.info('Starting daily ranking update cron job');
    const season = await getActiveSeasonFromDB();
    if (season) {
      await updateRanking({ seasonId: season._id });
      await checkRankingPoints({ seasonId: season._id });
      logger.info(`Cron job completed successfully at ${new Date().toISOString()}`);;
      // let users = await getUsersListFromDB({});
      // for (let user of users) {
      //   await sendNotification(
      //     "Rankings Updated",
      //     "The rankings have been updated based on the latest workout submissions.",
      //     user._id.toString(),
      //     { type: "RANKING_UPDATE" }
      //   )
      // }
    } else {
      logger.warn("No active season found for ranking update");
    }
  } catch (error) {
    logger.error("Error in daily ranking cron job:", {
      error: error.message,
      stack: error.stack
    });
  }
});

// Catch-all route for invalid routes
app.use((req, res) => {
  ResponseHandler.fail(
    res,
    commonResponses.fail.ROUTE_NOT_FOUND,
    status.NOT_FOUND,
    { details: `The requested route '${req.originalUrl}' does not exist.` }
  );
});

// Serve static files from 
app.use('/.well-known', express.static(path.join(__dirname, 'public/.well-known'), {
  dotfiles: 'allow'
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack); // Log the error stack trace for debugging

  ResponseHandler.fail(
    res,
    commonResponses.fail.INTERNAL_SERVER_ERROR,
    status.INTERNAL_SERVER_ERROR,
    { details: err.message }
  );
});

export default app;
