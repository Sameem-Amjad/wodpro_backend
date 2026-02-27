import mongoose from "mongoose";
import Chat from "../../models/chat.model.js";
import Message from "../../models/Message.model.js";

export const getChatById = async (chatId) => {
  const chat = await Chat.findById(chatId);
  return chat;
};

export const getOneOnOneChat = async (userId, otherUserId) => {
  return await Chat.findOne({
    isGroupChat: false,
    users: { $all: [userId, otherUserId], $size: 2 },
  });
};

export const getChatByPayload = async (payload) => {
  const chat = await Chat.findOne(payload);

  return chat;
};

export const getChatsByUserIdFromDB = async (userId) => {
  const chats = await Chat.find({ users: { $in: [userId] } })
    .populate("users", "firstName lastName profilePicture country city")
    .populate("latestMessage");

  return chats;
};

export const createNewChat = async (chatData) => {
  const chat = await Chat.create(chatData);
  return chat;
};

export const createNewMessage = async (messageData) => {
  const message = await Message.create(messageData);
  return message;
};

export const getUnreadCountPerChat = async (userId) => {
  const unreadCounts = await Message.aggregate([
    {
      $match: {
        "readby.user": { $ne: userId },
        sender: { $ne: userId },
      },
    },
    {
      $group: {
        _id: "$chat",
        unreadCount: { $sum: 1 },
      },
    },
  ]);

  return unreadCounts; // [{ _id: chatId, unreadCount: 3 }, ...]
};


export const getMyUnReadCountFromDB = async (userId) => {
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const result = await Message.aggregate([
    // Join with Chat to get chat participants
    {
      $lookup: {
        from: "chats", // collection name (lowercase plural by default)
        localField: "chat",
        foreignField: "_id",
        as: "chatDetails",
      },
    },
    {
      $unwind: "$chatDetails",
    },

    // Filter messages where the user is part of the chat
    {
      $match: {
        "chatDetails.users": objectUserId,
      },
    },

    // // Filter messages the user hasn't read
    {
      $match: {
        $or: [
          // Case 1: user not in readby array
          { "readby.user": { $ne: objectUserId } },
          // Case 2: user in readby array, but readAt is null
          {
            readby: {
              $elemMatch: {
                user: objectUserId,
                readAt: null,
              },
            },
          },
        ],
      },
    },

    {
      $match: {
        sender: { $ne: objectUserId },
      },
    },
    // // Count total unread messages
    {
      $count: "unreadCount",
    },
  ]);

  return result[0]?.unreadCount || 0;
};

export const getUnreadCountByChatId = async (chatId, userId) => {
  const unreadCount = await Message.countDocuments({
    chat: chatId,
    "readby.user": { $ne: userId },
    sender: { $ne: userId },
  });

  return unreadCount;
};

export const getMyMessagesFromDB = async (chatId) => {
  const messages = await Message.find({ chat: chatId })
    .populate("sender", "firstName lastName profilePicture")
    .populate("readby.user", "firstName lastName profilePicture")
    .sort({ createdAt: -1 });

  return messages;
};

export const getChatMembers = async (chatId) => {
  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    console.error("Invalid chatId:", chatId);
    return [];
  }
  let chat = await Chat.findById(chatId).select("users");
  return chat?.users.map((user) => user.toString()) || [];
};
