import { z } from "zod";
import { categoryValidator } from "../../../utils/validators/index.js";
import { SEASON_PHASES } from "../../../constants/enums.js";

export const getRankingsValidator = z.object({
  season: z.string({
    required_error: "Season ID is required",
    invalid_type_error: "Season ID must be a string",
  }).optional(),
  category: categoryValidator,
  phase: z.enum(SEASON_PHASES, {
    required_error: "Phase is required",
    invalid_type_error: "Phase must be one of the defined season phases",
  }).optional(),
  workoutId: z.string({
    invalid_type_error: "Workout ID must be a string",
  }).optional(),
  year: z.number({
    invalid_type_error: "Year must be a number",
  }).optional(),
  boxName: z.string({
    invalid_type_error: "Box Name must be a string",
  }).optional(),
  country: z.string({
    invalid_type_error: "Country must be a string",
  }).optional(),
  city: z.string({
    invalid_type_error: "City must be a string",
  }).optional(),
  page: z.number({
    invalid_type_error: "Page must be a number",
  }).min(1).optional(),
  limit: z.number({
    invalid_type_error: "Limit must be a number",
  }).min(1).max(100).optional(),
});
