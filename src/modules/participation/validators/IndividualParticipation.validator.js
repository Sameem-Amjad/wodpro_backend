import { z } from "zod";
import {
  PARTICIPATION_CATEGORIES,
  PARTICIPATION_TYPES,
  PAYMENT_STATUS,
} from "../../../constants/enums.js";

export const IndividualParticipationValidator = z
  .object({
    category: z.enum(
      PARTICIPATION_CATEGORIES,
      { required_error: "category is required" },
      { invalid_type_error: "category must be a string" }
    ).refine(
      (val) =>
        ![
          "Master +40 Individual F",
          "RX Individual F",
          "Hybrid Individual M",
          "Hybrid Individual F",
        ].includes(val),

      { message: "participation for this category is closed" },

    ),
  })
  .strict();
