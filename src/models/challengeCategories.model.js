import mongoose from "mongoose";
import { CHALLENGE_CATEGORIES_UNITS } from "../constants/enums.js";

const challengeCategoriesSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    unit: {
      type: String,
      required: true,
      enum: CHALLENGE_CATEGORIES_UNITS,
    },
  },
  {
    timestamps: true,
  }
);

const ChallengeCategories = mongoose.model(
  "ChallengeCategories",
  challengeCategoriesSchema
);
export default ChallengeCategories;
