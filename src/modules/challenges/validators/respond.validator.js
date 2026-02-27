import { z } from "zod";
import { CHALLENGE_ACTIONS } from "../../../constants/enums.js";

export const respondValidator = z.object({
  action: z.enum(CHALLENGE_ACTIONS, {
    required_error: "Action is required",
  }),
});
