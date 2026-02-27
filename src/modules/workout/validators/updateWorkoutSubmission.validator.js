import { z } from "zod";

export const updateWorkoutSubmissionValidator = z.object({
  videos: z
    .object({
      workout: z
        .string()
        .url({ message: "Workout video must be a valid URL" })
        .optional(),
      instrument: z
        .string()
        .url({ message: "Instrument video must be a valid URL" })
        .optional(),
    })
    .optional(),

  isCompleted: z.boolean().optional(),

  userScore: z
    .number({
      required_error: "Score is required",
      invalid_type_error: "Score must be a number",
    })
    .int("Score must be an integer")
    .nonnegative()
    .optional(),
});

export default updateWorkoutSubmissionValidator;
