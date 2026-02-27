import { z } from "zod";

export const followValidator = z
  .object({
    user: z
      .string({
        required_error: "User ID is required",
        invalid_type_error: "User ID must be a string",
      })
      .optional(),
    team: z
      .string({
        required_error: "Team ID is required",
        invalid_type_error: "Team ID must be a string",
      })
      .optional(),
  })
  .refine(
    (data) => {
      // Ensure that either user or team is provided, but not both
      return (data.user && !data.team) || (!data.user && data.team);
    },
    {
      message: "Either user or team must be provided, but not both",
      path: ["user", "team"], // This helps indicate which fields the error is about
    }
  );
