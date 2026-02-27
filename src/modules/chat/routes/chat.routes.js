import express from "express";
import Paths from "../../../constants/Paths.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import {
  handleGetMyChatMessages,
  handleGetMyChats,
  handleGetMyUnReadCount,
} from "../controllers/chat.controller.js";

const router = express.Router();

router.get(
  Paths.Chats.Index,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyChats)
);

router.get(
  Paths.Chats.UnReadCount,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyUnReadCount)
);

router.get(
  Paths.Chats.Messages,
  asyncHandler(authenticate),
  asyncHandler(handleGetMyChatMessages)
);

export default router;
