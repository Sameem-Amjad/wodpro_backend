import mongoose from "mongoose";
import {
  PARTICIPATION_CATEGORIES,
  PARTICIPATION_TYPES,
  SEASON_PHASES,
} from "../constants/enums.js";
import {
  createRanking,
  getRankingFromDB,
} from "../repositories/ranking/ranking.repository.js";

const participationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
    season: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Season",
    },
    category: {
      type: String,
      enum: PARTICIPATION_CATEGORIES,
    },
    type: {
      type: String,
      enum: PARTICIPATION_TYPES,
      required: true,
    },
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
    isAddedByAdmin: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

participationSchema.pre("save", async function (next) {
  if (this.isModified("payment") && this.payment && this.isAddedByAdmin === false) {
    this.$locals.shouldCreateRanking = true;
  }
  next();
});

participationSchema.post("save", async function (doc, next) {
  try {
    if (!doc.$locals.shouldCreateRanking) {
      return next();
    }

    let rankingPayload = {
      season: doc.season,
    };

    if (doc.team) {
      rankingPayload.team = doc.team;
    } else {
      rankingPayload.user = doc.user;
    }

    const existingRanking = await getRankingFromDB(rankingPayload);

    if (!existingRanking) {

      rankingPayload = {
        ...rankingPayload,
        phases: SEASON_PHASES.map((phase) => ({
          phase,
          division: null,
          qualifiedForNextPhase: false,
          workouts: [],
        })),
      };

      await createRanking(rankingPayload);
    }

    next();
  } catch (err) {
    console.error("Error in Participation post-save:", err);
    next(err);
  }
});

// Optional: Add custom methods
participationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  delete obj._id;
  return obj;
};

participationSchema.methods.getPublicData = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  delete obj.createdAt;
  delete obj.updatedAt;
  delete obj._id;
  delete obj.deleted;
  delete obj.deletedAt;

  return obj;
};

participationSchema.pre(/^find/, function (next) {
  this.where({ deleted: false });
  next();
});

const Participation = mongoose.model("Participation", participationSchema);
export default Participation;
