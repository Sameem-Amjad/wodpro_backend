import mongoose, { Schema } from "mongoose";
import { PAYMENT_STATUS } from "../constants/enums.js";

/* -------------------------------------------------------
 * Challenge Schema
 * ----------------------------------------------------- */
const participantSubSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Ownership */
    isOwner: { type: Boolean, default: false },

    /* Invitation / response status */
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },

    /* Payment tracking */
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUS,
      default: "pending",
    },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },

    /* Timestamps */
    invitedAt: Date,
    respondedAt: Date,
    joinedAt: Date,
  },
  { _id: false }
);

const challengeSchema = new Schema(
  {
    /* Media */
    bannerPicture: { type: String, trim: true },

    /* Core details */
    title: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true, lowercase: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    /* Category ref */
    category: {
      type: Schema.Types.ObjectId,
      ref: "ChallengeCategories",
      required: true,
    },

    /* Creator (user or admin) */
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "createdByModel",
    },
    createdByModel: { type: String, required: true, enum: ["User", "Admin"] },

    /* Global‑invite flag (for admin challenges) */
    inviteAllUsers: { type: Boolean, default: false },

    /* Unified participant tracking */
    participants: [participantSubSchema],

    /* Entry fee */
    betAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Ongoing", "Pending Review", "Completed"],
      default: "Pending Review",
    }
  },
  { timestamps: true }
);

/* S3 helper: expose full URL */
challengeSchema.methods.toJSON = function () {
  const obj = this.toObject();

  return obj;
};

export default mongoose.model("Challenge", challengeSchema);
