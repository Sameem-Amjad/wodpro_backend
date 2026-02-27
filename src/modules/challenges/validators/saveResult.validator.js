import { z } from "zod";

export const saveResultValidator = z.object({
  challengeId: z
    .string({
      required_error: "Challenge ID is required",
    })
    .min(1, "Challenge ID must not be empty"),

  userScore: z
    .string({
      required_error: "user score is required",
    })
    .min(1, "user score must not be empty"),
});
