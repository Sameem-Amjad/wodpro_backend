import mongoose from "mongoose";

const challengeResultSchema = new mongoose.Schema({
  challengeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Challenge",
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  videoUrls: {
    workout: {
      type: String,
      required: false,
    },
    instrument: {
      type: String,
      required: false,
    },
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
  points: {
    type: Number,
    default: 0, // Points awarded based on finalScore
  },
  rank: {
    type: Number,
    default: null, // Set during ranking calculation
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
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  judgeFeedback: {
    type: String,
    default: "",
  }
});

const ChallengeResult = mongoose.model(
  "ChallengeResult",
  challengeResultSchema
);

export default ChallengeResult;
