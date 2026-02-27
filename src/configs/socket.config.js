import { Server } from "socket.io";
import http from "http";
import registerSockets from "../sockets/index.js";
import { verifyToken } from "../utils/common/jwt.utils.js";
import { commonResponses } from "../utils/common/responseMessages.js";
import { setIO } from "../utils/common/utils/socket.js";
import { findUserById } from "../repositories/user/user.repository.js";
import logger from "../logger/index.js";

// Main function to set up HTTP and socket.io server
export const setupSocketServer = (app) => {
  const server = http.createServer(app);

  const io = new Server(server, {
    maxHttpBufferSize: 100 * 1024 * 1024, // 100MB limit
    transports: ["websocket", "polling"],
    cors: {
      origin: ["http://localhost:5173", "*"],
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  setIO(io);

  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    const token = socket.handshake.headers.token;

    if (!token) {
      return next(new Error(commonResponses.fail.AUTHENTICATION_TOKEN_MISSING));
    }

    try {
      const decoded = verifyToken(token);
      const user = await findUserById(decoded.id);
      socket.user = user;

      next();
    } catch (error) {
      return next(new Error(commonResponses.fail.INVALID_TOKEN));
    }
  });

  // Register all socket events
  io.on("connection", (socket) => {
    registerSockets(socket);

    socket.on("disconnect", () => {
      logger?.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return server;
};
