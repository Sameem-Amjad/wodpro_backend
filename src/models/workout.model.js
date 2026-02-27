import mongoose from "mongoose";
import { SEASON_DIVISIONS, SEASON_PHASES, WORKOUT_TYPES } from "../constants/enums.js";

const workoutSchema = new mongoose.Schema(
  {
    bannerPicture: {
      type: String,
      trim: true,
    },
    videoUrl: {
      type: String,
      trim: true,
      required: true,
    },
    phase: {
      type: String,
      required: true,
      trim: true,
      enum: SEASON_PHASES,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    season: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Season",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    maxDuration: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    exercises: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
      enum: WORKOUT_TYPES,
    },
    work: {
      type: String,
      trim: true,
    },
    rest: {
      type: String,
      trim: true,
    },
    round: {
      type: String,
      trim: true,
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
    division: {
      type: String,
      enum: SEASON_DIVISIONS,
      required: function () {
        return this.phase === "Playoff";
      }
    }
  },
  {
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

// Optional: Add custom methods
workoutSchema.methods.toJSON = function () {
  const workout = this.toObject();
  workout.id = workout._id;
  delete workout._id;
  return workout;
};

workoutSchema.pre("save", function (next) {
  if (this.phase === "Playoff") {
    this.scoringMultiplier = 1.5;
  } else if (this.phase === "Grand Final") {
    this.scoringMultiplier = 2;
  } else {
    this.scoringMultiplier = 1;
  }

  next();
});

workoutSchema.methods.getPublicData = function () {
  const workout = this.toObject();
  workout.id = workout._id;
  delete workout.createdAt;
  delete workout.__v;
  delete workout.deleted;

  return workout;
};

workoutSchema.methods.remove = async function () {
  this.isActive = false;
  this.deleted = true;
  this.deletedAt = new Date();
  return await this.save();
};

workoutSchema.pre(/^find/, function (next) {
  if (!this.getOptions().skipDeletedFilter) {
    this.where({ deleted: false });
  }
  next();
});

workoutSchema.statics.findWithDeleted = function (filters) {
  return this.find(filters).setOptions({ skipDeletedFilter: true });
};

const Workout = mongoose.model("Workout", workoutSchema);
export default Workout;
