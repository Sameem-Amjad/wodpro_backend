import { z } from "zod";

const workoutSubmissionValidator = z.object({
  isCompleted: z.boolean().optional(),

  userScore: z
    .number({
      required_error: "Score is required",
      invalid_type_error: "Score must be a number",
    })
    .int("Score must be an integer")
    .nonnegative(),
});

export const getWorkoutDetailValidator = z.object({
  userId: z.string({
    required_error: "User ID is required",
    invalid_type_error: "User ID must be a string",
  }).optional(),
  teamId: z.string({
    required_error: "Team ID is required",
    invalid_type_error: "Team ID must be a string",
  }).optional(),
}).refine(
  (data) => (data.userId && !data.teamId) || (!data.userId && data.teamId),
  {
    message: "Either userId or teamId is required, but not both.",
    path: ["userId", "teamId"],
  }
);

export const AdminWorkoutSubmissionValidator = z.object({
  userId: z.string({
    required_error: "User ID is required",
    invalid_type_error: "User ID must be a string",
  }),
  workoutId: z.string({
    required_error: "Workout ID is required",
    invalid_type_error: "Workout ID must be a string",
  }),
  seasonId: z.string({
    required_error: "Season ID is required",
    invalid_type_error: "Season ID must be a string",
  }),
  isCompleted: z.boolean({
    required_error: "isCompleted is required",
    invalid_type_error: "isCompleted must be a boolean",
  }),
  userScore: z
    .number({
      required_error: "Score is required",
      invalid_type_error: "Score must be a number",
    })
    .int("Score must be an integer")
    .nonnegative(),
  videos: z.object({
    instrument: z.string({
      required_error: "Instrument video URL is required",
      invalid_type_error: "Instrument video URL must be a string",
    }),
    workout: z.string({
      required_error: "Workout video URL is required",
      invalid_type_error: "Workout video URL must be a string",
    }),
  }),
});

export default workoutSubmissionValidator;
