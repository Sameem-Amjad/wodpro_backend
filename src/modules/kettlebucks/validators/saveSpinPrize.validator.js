import { z } from "zod";
import { KETTLEBUCKS_PRIZES } from "../../../constants/enums.js";

export const saveSpinPrizeValidator = z
  .object({
    prize: z.enum(Object.keys(KETTLEBUCKS_PRIZES), {
      required_error: "Prize is required",
      invalid_type_error: "Invalid prize type",
    }),
  })
  .strict();

export const GetKettleBucksValidator = z.object({
  season: z.string().optional(),
  searchName: z.string().optional(),
  page: z.number().min(1).optional(),
  limit: z.number().min(1).optional(),
}).strict();
