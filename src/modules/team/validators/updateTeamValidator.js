import { z } from "zod";
import { emailValidator } from "../../../utils/validators/index.js";

export const updateTeamValidator = z.object({
  name: z
    .string(
      { required_error: "Team name is required" },
      { invalid_type_error: "Team name must be a string" }
    )
    .toLowerCase()
    .optional(),
  invitations: z
    .array(emailValidator, {
      required_error: "Invitations are required",
      invalid_type_error: "Invitations must be an array of objects",
    })
    .optional(),
});
