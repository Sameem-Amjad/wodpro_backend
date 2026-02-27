import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    isGroupChat: {
      type: Boolean,
      default: false,
    },

    isWodChat: {
      type: Boolean,
      default: false, // Indicates if this chat is specifically for WOD-related discussions
    },

    name: {
      type: String,
      trim: true,
    },

    // Participants in the chat
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Latest message shown in inbox preview
    latestMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },

    // Optional: For group profile image
    groupImage: {
      type: String, // URL or Firebase path
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
