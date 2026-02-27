import mongoose from "mongoose";
import { PARTICIPATION_CATEGORIES } from "../constants/enums.js";
import { wodpro_categories } from "../shared/data/wodproCategories.js";

/* -------------------------------------------------------
 * Participant SubSchema
 * ----------------------------------------------------- */
const participantSubSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // will be null at invite time
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: function () {
        return !this.user; // email is required if user is null
      },
    },
    status: {
      type: String,
      enum: ["invited", "joined", "removed", "declined"],
      default: "invited",
    },
    isOwner: { type: Boolean, default: false },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    removalFeePayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },

    invitedAt: Date,
    joinedAt: Date,
    removedAt: Date,
    declinedAt: Date,
    paidAt: Date,
  },
  { _id: false }
);

/* -------------------------------------------------------
 * Team Schema
 * ----------------------------------------------------- */
const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    banner: {
      type: String,
      default: null,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: PARTICIPATION_CATEGORIES,
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    season: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Season",
    },

    participants: [participantSubSchema],

    isCaptainPayingFullFee: { type: Boolean, default: false },

    deleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false,
    },
    division: {
      type: String,
      enum: ["Bronze", "Diamond", "Platinum"],
      default: null,
    }
  },
  { timestamps: true }
);

/* -------------------------------------------------------
 * Methods
 * ----------------------------------------------------- */
teamSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  delete obj.__v;
  return obj;
};

teamSchema.methods.getPublicData = function () {
  const obj = this.toJSON();
  delete obj.createdAt;
  delete obj.updatedAt;
  delete obj.deleted;
  delete obj.deletedAt;
  return obj;
};

teamSchema.methods.isTeamCompleted = function () {
  const groupSize = wodpro_categories.find(
    (cat) => cat.label === this.category
  )?.groupSize;

  const activeParticipants = this.participants.filter(
    (p) => p.status === "joined"
  );

  return activeParticipants.length === groupSize;
};

teamSchema.methods.isFullyPaid = function () {
  const activeParticipants = this.participants.filter(
    (p) => p.status === "joined"
  );

  if (this.isCaptainPayingFullFee) {
    const captain = this.participants.find((p) => p.isOwner);
    return !!captain?.payment;
  }

  return activeParticipants.every((p) => p.payment !== null);
};

/* -------------------------------------------------------
 * Middleware
 * ----------------------------------------------------- */
teamSchema.pre(/^find/, function (next) {
  this.where({ deleted: false });
  next();
});

teamSchema.post("save", async function (doc) {
  // Only apply when captain is paying for full team
  if (!doc.isCaptainPayingFullFee) return;

  const captainParticipant = doc.participants.find((p) => p.isOwner);
  if (!captainParticipant?.payment) return;

  const captainPaymentId = captainParticipant.payment;

  const modifiedParticipants = doc.participants.map((p) => {
    if (
      p.status === "joined" &&
      (!p.payment || p.payment.toString() !== captainPaymentId.toString())
    ) {
      p.payment = captainPaymentId;
      p.paidAt = p.paidAt || new Date();
    }
    return p;
  });

  // Avoid infinite loop by checking if anything was changed
  const isModified =
    JSON.stringify(modifiedParticipants) !== JSON.stringify(doc.participants);
  if (isModified) {
    doc.participants = modifiedParticipants;
    await doc.constructor.updateOne(
      { _id: doc._id },
      { participants: modifiedParticipants }
    );
  }
});

export default mongoose.model("Team", teamSchema);
