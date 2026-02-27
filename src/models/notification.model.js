import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["info", "warning", "error"], required: true },
    notificationType: { type: String, enum: ["chat", "challenge", "practice", "kettlebucks", "workout", "general"], required: true },
    createdAt: { type: Date, default: Date.now },
    isRead: { type: Boolean, default: false },
    sentByAdmin: { type: Boolean, default: false }
}, { timestamps: true });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
