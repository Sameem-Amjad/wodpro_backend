import mongoose from "mongoose";
import {
  KETTLEBUCK_PRIZE_STATUSES,
  KETTLEBUCKS_ACTIVITIES,
  KETTLEBUCKS_PRIZES,
} from "../constants/enums.js";

const activitySchema = new mongoose.Schema({
  activityType: {
    type: String,
    enum: Object.keys(KETTLEBUCKS_ACTIVITIES),
    required: true,
  },
  kettlebucks: { type: Number, default: 0, required: true },
  date: { type: Date, default: Date.now },
});

const spinPrizeSchema = new mongoose.Schema({
  prize: {
    type: String,
    enum: Object.keys(KETTLEBUCKS_PRIZES),
    required: true,
  },
  status: { type: String, enum: KETTLEBUCK_PRIZE_STATUSES, default: "Pending" },
  date: { type: Date, default: Date.now },
});

const kettlebuckSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // user who has the kettlebuck
      required: true,
    },
    kettlebucks: {
      type: Number,
      default: 0, // default count of kettlebucks
    },
    activityLog: [activitySchema],
    spinHistory: [spinPrizeSchema],
  },
  { timestamps: true }
);

const Kettlebuck = mongoose.model("Kettlebuck", kettlebuckSchema);

export default Kettlebuck;
