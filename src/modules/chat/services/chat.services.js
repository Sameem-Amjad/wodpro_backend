import Message from "../../../models/Message.model.js";
import {
  createNewChat,
  createNewMessage,
  getChatById,
  getChatByPayload,
  getChatsByUserIdFromDB,
  getMyMessagesFromDB,
  getMyUnReadCountFromDB,
  getOneOnOneChat,
  getUnreadCountPerChat,
} from "../../../repositories/chat/chat.repositories.js";
import { createNotification } from "../../../repositories/notifications/notifications.repositories.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";
import { onlineUsers } from "../../../sockets/chat.socket.js";
import { responseMessages } from "../responses/chat.responses.js";

export const sendMessage = async ({
  socket,
  senderId,
  receiverId,
  chatId,
  content,
}) => {
  let chat;
  const user = socket.user;

  if (chatId) {
    chat = await getChatById(chatId);
  } else {
    chat = await getChatByPayload({
      isGroupChat: false,
      users: { $all: [senderId, receiverId], $size: 2 },
    });

    if (!chat) {
      chat = await createNewChat({
        isGroupChat: false,
        users: [senderId, receiverId],
        createdBy: senderId,
      });
    }
  }

  let message = await createNewMessage({
    chat: chat._id,
    sender: senderId,
    content,
  });

  message = await message.populate(
    "sender",
    "firstName lastName profilePicture"
  );

  chat.latestMessage = message._id;
  await chat.save();

  chat = await chat.populate("users", "firstName lastName profilePicture");

  const senderName = user?.firstName + " " + user?.lastName || "Someone";
  const senderIdStr = senderId.toString();
  const chatIdStr = chat._id.toString();

  // // Emit new message and send push notifications to all users except sender
  // chat.users.forEach((user) => {
  //   const userIdStr = user._id.toString();

  //   if (userIdStr !== senderIdStr) {
  //     // Emit new message to user via socket
  //     socket.to(userIdStr).emit("newMessage", message);

  //     // Send push notification
  //     sendNotification(`${senderName}`, message.content, userIdStr, {
  //       type: "chat",
  //       chatId: chatIdStr,
  //       senderId: senderIdStr,
  //       senderName,
  //       message: message.content,
  //     });
  //     try {
  //       // Create notification in the database
  //       createNotification({
  //         userId: userIdStr,
  //         title: `${senderName} sent you a message`,
  //         message: message.content,
  //         type: "info",
  //         notificationType: "chat",
  //       });
  //     } catch (error) {
  //       console.error("Error creating notification:", error);
  //       throw error;
  //     }
  //   }
  // });

  const notificationPromises = chat.users
    .filter(user => user._id.toString() !== senderIdStr)
    .map(user => {
      const userIdStr = user._id.toString();

      // Emit new message via socket
      socket.to(userIdStr).emit("newMessage", message);

      // Send push notification
      sendNotification(`${senderName}`, message.content, userIdStr, {
        type: "chat",
        chatId: chatIdStr,
        senderId: senderIdStr,
        senderName,
        message: message.content,
      });

      // Return DB save promise
      return createNotification({
        userId: userIdStr,
        title: `${senderName} sent you a message`,
        message: message.content,
        type: "info",
        notificationType: "chat",
      });
    });

  try {
    await Promise.all(notificationPromises);
  } catch (error) {
    console.error("Error creating notifications:", error);
    throw error;
  }


  // Wait for all notifications to finish (in parallel)

  return { message, chat };
};

export const getChatsByUserId = async (userId) => {
  const ONLINE_USERS = Array.from(onlineUsers.keys());

  let chats = await getChatsByUserIdFromDB(userId);
  const unreadCounts = await getUnreadCountPerChat(userId);

  chats = chats.map((chat) => {
    const plainChat = chat.toObject();

    const unreadCount = unreadCounts.find(
      (uc) => uc._id.toString() === chat._id.toString()
    );
    plainChat.unreadCount = unreadCount ? unreadCount.unreadCount : 0;

    if (plainChat.isGroupChat) {
      plainChat.users = plainChat.users.map((user) => ({
        ...user,
        isOnline: ONLINE_USERS.includes(user._id.toString()),
      }));
    } else if (plainChat.users.length === 2) {
      const otherUser = plainChat.users.find(
        (u) => u._id.toString() !== userId.toString()
      );

      plainChat.isOnline = ONLINE_USERS.includes(otherUser._id.toString());
    }

    return plainChat;
  });

  return chats;
};

export const updateReadStatus = async (chatId, userId) => {
  // Update read status for all messages in the chat
  await Message.updateMany(
    {
      chat: chatId,
      sender: { $ne: userId },
      "readby.user": { $ne: userId }, // correct way to check nested field
    },
    {
      $addToSet: {
        readby: { user: userId, readAt: new Date() },
      },
    }
  );
};

export const getMyChatMessages = async ({ chatId, userId, otherUserId }) => {
  let chat;

  if (chatId) {
    chat = await getChatById(chatId);
  } else if (otherUserId) {
    chat = await getOneOnOneChat(userId, otherUserId);
  } else {
    const error = new Error(responseMessages.fail.CHAT_ID_OR_USER_ID_REQUIRED);
    error.status = 400;
    throw error;
  }

  if (!chat) {
    const error = new Error(responseMessages.fail.CHAT_NOT_FOUND);
    error.status = 404;
    throw error;
  }

  // Ensure user is a participant of the chat
  if (
    !Array.isArray(chat.users) ||
    !chat.users.some((user) => user.toString() === userId.toString())
  ) {
    const error = new Error(responseMessages.fail.ACCESS_DENIED);
    error.status = 403;
    throw error;
  }

  const messages = await getMyMessagesFromDB(chat._id);
  return messages;
};

export const createNewGroupChat = async (groupData, userId) => {
  const { name, users, isWodGroup, teamId, groupImage } = groupData;

  if (isWodGroup && !name) {
    const error = new Error(responseMessages.fail.WOD_GROUP_NAME_REQUIRED);
    error.status = 400;
    throw error;
  }
  if (!isWodGroup && (!name || !Array.isArray(users) || users.length === 0)) {
    const error = new Error(responseMessages.fail.INVALID_GROUP_DATA);
    error.status = 400;
    throw error;
  }

  // Ensure the creator is included in the group
  if (!users.includes(userId)) {
    users.push(userId);
  }

  const chatData = {
    isGroupChat: true,
    name,
    users,
    createdBy: userId,
    isWodChat: isWodGroup || false, // Set isWodChat based on isWodGroup
    groupImage,
  };

  if (isWodGroup) {
    chatData.name = `WOD Group: ${name}`;
    chatData._id = teamId;
  }

  let chat = await createNewChat(chatData);

  chat = await chat.populate("users", "firstName lastName profilePicture");

  return chat;
};

export const getMyUnReadCount = async (userId) => {
  const unreadCounts = await getMyUnReadCountFromDB(userId);
  return unreadCounts;
};
