import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/chat.responses.js";
import {
  createNewGroupChat,
  getChatsByUserId,
  getMyChatMessages,
  getMyUnReadCount,
  sendMessage,
  updateReadStatus,
} from "../services/chat.services.js";
import { getChatById } from "../../../repositories/chat/chat.repositories.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";

export const handleSendMessage = async (
  socket,
  { receiverId, chatId, content },
  senderId
) => {
  try {
    const { message, chat } = await sendMessage({
      socket,
      senderId,
      receiverId,
      chatId,
      content,
    });

    // Emit to sender
    socket.emit("messageSent", { message, chatId: chat._id });
  } catch (error) {

    socket.emit("error", {
      message: responseMessages.fail.MESSAGE_SENDING_FAILED,
      error: error.message,
    });
  }
};

export const handleReadMessages = async (socket, chatId, userId) => {
  try {
    // ✅ Update read status in the database
    await updateReadStatus(chatId, userId);

    // ✅ Emit read receipt to all users in the chat except the reader
    const chat = await getChatById(chatId);
    chat.users.forEach((user) => {
      const recipientId = user._id.toString();
      if (recipientId !== userId.toString()) {
        socket.to(recipientId).emit("messagesRead", {
          chatId: chat._id,
          readerId: userId,
        });
      }
    });
  } catch (error) {

    socket.emit("error", {
      message: responseMessages.fail.MESSAGE_READ_FAILED,
      error: error.message,
    });
  }
};

export const handleGetMyChats = async (req, res) => {
  try {
    const userId = req.user._id;
    // Fetch chats for the user
    const result = await getChatsByUserId(userId);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.CHATS_FETCHED,
      status.OK
    );
  } catch (error) {
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetMyChatMessages = async (req, res) => {
  try {
    const chatId = req.query?.chatId;
    const userId = req.user._id;
    const otherUserId = req.query?.otherUserId;

    const result = await getMyChatMessages({ chatId, userId, otherUserId });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.CHATS_FETCHED,
      status.OK
    );
  } catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleCreateGroup = async ({ socket, groupData, userId }) => {
  try {
    const group = await createNewGroupChat(groupData, userId);

    if (!group) {
      const error = new Error(responseMessages.fail.GROUP_CREATION_FAILED);
      error.status = status.BAD_REQUEST;
      throw error;
    }

    const groupPayload = { group };

    // Emit groupCreated to all group members using their user ID rooms
    const uniqueUserIds = new Set(
      group.users.map((user) => user._id.toString())
    );

    uniqueUserIds.forEach((memberId) => {
      if (memberId !== userId.toString()) {
        // Direct emit to creator
        socket.emit("groupCreated", groupPayload);

        sendNotification(
          `${groupData.name}`,
          `you have been added to ${groupData.name}`,
          memberId,
          {
            type: "chat group created",
            groupImage: groupData.groupImage,
          }
        );
      } else {
        socket.to(memberId).emit("groupCreated", groupPayload);
      }
    });
  } catch (error) {
    console.error("Error creating group:", error);

    socket.emit("error", {
      message: responseMessages.fail.GROUP_CREATION_FAILED,
      error: error.message,
    });
  }
};

export const handleGetMyUnReadCount = async (req, res) => {
  try {
    const userId = req.user._id;
    const unreadCount = await getMyUnReadCount(userId);

    return ResponseHandler.success(
      res,
      { unreadCount },
      responseMessages.success.UNREAD_COUNT_FETCHED,
      status.OK
    );
  } catch (error) {
    console.error("Error fetching unread count:", error);

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
