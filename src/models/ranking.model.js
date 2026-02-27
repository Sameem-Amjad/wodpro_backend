import mongoose from "mongoose";
import { SEASON_DIVISIONS, SEASON_PHASES, WORKOUT_TYPES } from "../constants/enums.js";

const workoutResultSchema = new mongoose.Schema(
  {
    workout: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      required: true,
    },
    totalScore: {
      type: Number,
      required: true,
    },
    points: {
      type: Number,
      required: true,
    },
    rank: {
      type: Number,
      default: null,
    },
    type: {
      type: String,
      enum: WORKOUT_TYPES,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const phaseResultSchema = new mongoose.Schema(
  {
    phase: {
      type: String,
      enum: SEASON_PHASES,
      required: true,
    },
    division: {
      type: String,
      enum: SEASON_DIVISIONS,
      default: null,
    },
    qualifiedForNextPhase: {
      type: Boolean,
      default: false,
    },
    inGrandFinal: {
      type: Boolean,
      required: function () {
        return this.phase === "Playoff";
      },
      default: false,
    },
    points: {
      type: Number,
      default: 0,
    },
    previousPhasePoints: {
      type: Number,
      required: function () {
        return this.phase === "Playoff" || this.phase === "Grand Final";
      },
      default: 0,
    },
    workouts: [workoutResultSchema],
  },
  { _id: false }
);

const rankingSchema = new mongoose.Schema(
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
    phases: [phaseResultSchema],
  },
  {
    timestamps: true,
  }
);

// Indexes for leaderboard queries
rankingSchema.index({
  season: 1,
  category: 1,
  "phases.phase": 1,
  "phases.division": 1,
  "phases.workouts.rank": 1,
});

const Ranking = mongoose.model("Ranking", rankingSchema);
export default Ranking;
