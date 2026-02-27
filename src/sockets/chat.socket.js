// src/sockets/chatSocket.js or chatSocket.ts

import {
  handleCreateGroup,
  handleReadMessages,
  handleSendMessage,
} from "../modules/chat/controllers/chat.controller.js";
import { getChatMembers } from "../repositories/chat/chat.repositories.js";

export const onlineUsers = new Map(); // key: userId, value: socket.id

export const registerChatSocket = (socket) => {
  const userId = socket.user?._id.toString();
  const firstName = socket.user?.firstName;

  socket.on("createGroup", (groupData) => {
    handleCreateGroup({ socket, groupData, userId });
  });

  socket.on("sendMessage", (payload) =>
    handleSendMessage(socket, payload, userId)
  );

  socket.on("readMessages", (chatId) => {
    handleReadMessages(socket, chatId, userId);
  });

  // ✅ JOIN ONLY USER ROOM
  socket.on("joinUser", () => {
    socket.join(userId);
    onlineUsers.set(userId, socket.id);

    // Notify others this user is online
    socket.broadcast.emit("user-online", userId);
  });

  // ✅ TYPING
  socket.on("typing", async (chatId) => {
    const members = await getChatMembers(chatId);

    members.forEach((memberId) => {
      if (memberId !== userId) {
        socket.to(memberId).emit("typing", { chatId, userId, firstName });
      }
    });
  });

  // ✅ STOP TYPING
  socket.on("stopTyping", async (chatId) => {
    const members = await getChatMembers(chatId);
    members.forEach((memberId) => {
      if (memberId !== userId) {
        socket.to(memberId).emit("stopTyping", { chatId, userId, firstName });
      }
    });
  });

  // ✅ READ RECEIPT
  socket.on("readMessage", async (chatId) => {
    const members = await getChatMembers(chatId);
    members.forEach((memberId) => {
      if (memberId !== readerId) {
        socket.to(memberId).emit("messageRead", { chatId, userId });
      }
    });
  });

  // ✅ DISCONNECT
  socket.on("disconnect", (err) => {
    const userId = [...onlineUsers.entries()].find(
      ([_, id]) => id === socket.id
    )?.[0];
    if (userId) {
      onlineUsers.delete(userId);
      socket.broadcast.emit("user-offline", userId);
    }
  });
};
