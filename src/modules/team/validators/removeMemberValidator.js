import { z } from "zod";
import { emailValidator } from "../../../utils/validators/index.js";

export const removeMemberValidator = z.object({
  teamId: z.string(
    { required_error: "Team ID is required" },
    { invalid_type_error: "Team ID must be a string" }
  ),
  email: emailValidator,
  paymentIntent: z.string().optional(),
});
