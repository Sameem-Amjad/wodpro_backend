import mongoose from "mongoose";

const workoutSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
    season: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Season",
    },
    workout: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: true,
    },
    userScore: {
      type: Number,
      required: true,
    },
    judgeScore: {
      type: Number,
      default: null, // Judge may override userScore
    },
    finalScore: {
      type: Number,
      required: true,
    },
    feedback: {
      type: String,
      trim: true,
      default: "",
    },
    videos: {
      workout: {
        type: String,
        trim: true,
      },
      instrument: {
        type: String,
        trim: true,
      },
    },
    judgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin", // assuming judges are also users
      default: null,
    },
    judgedAt: {
      type: Date,
      default: null,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

workoutSubmissionSchema.pre(
  ["updateOne", "updateMany", "findOneAndUpdate"],
  function (next) {
    this.set({ updatedAt: new Date() });
    next();
  }
);

const WorkoutSubmission = mongoose.model(
  "WorkoutSubmission",
  workoutSubmissionSchema
);

export default WorkoutSubmission;
