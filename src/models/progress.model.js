import mongoose from "mongoose";
import { PROGRESS_EXERCISES_UNITS } from "../constants/enums.js";

const HistorySchema = new mongoose.Schema({
  input: { type: Number, trim: true },
  recordedAt: { type: Date, default: Date.now },
});

const ExerciseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  rank: { type: String, trim: true },
  score: { type: Number, trim: true, default: 0 },
  history: [HistorySchema],
});

const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  score: { type: Number, trim: true, default: 0 },
  rank: { type: String, trim: true },
  unit: { type: String, enum: PROGRESS_EXERCISES_UNITS },
  exercises: [ExerciseSchema],
});

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // ✅ Faster querying by user
    },
    rank: { type: String, trim: true },
    score: { type: Number, trim: true, default: 0 },
    categories: [CategorySchema],
  },
  {
    timestamps: true,
  }
);

const Progress = mongoose.model("Progress", progressSchema);
export default Progress;
