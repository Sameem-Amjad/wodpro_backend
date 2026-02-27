import { z } from "zod";
import { isoDate, objectId } from "../../../utils/validators/index.js";

/** ─────────────────────────────────────────
 *  Main Challenge validator (aligned with DB model)
 *  ─────────────────────────────────────────
 */
export const createChallengeValidator = z
  .object({
    title: z
      .string({ required_error: "Title is required" })
      .trim()
      .transform((s) => s.toLowerCase()),

    description: z
      .string({ required_error: "Description is required" })
      .trim()
      .transform((s) => s.toLowerCase()),

    startDate: isoDate,
    endDate: isoDate,

    category: objectId,

    inviteAllUsers: z
      .union([z.boolean(), z.string()])
      .optional()
      .transform((val) => (typeof val === "string" ? true : val)),

    participants: z
      .array(
        z.object({
          user: objectId,
        })
      )
      .optional(),

    betAmount: z
      .string({ required_error: "betAmount is required" })
      .trim()
      .transform((s) => parseFloat(s))
      .refine((value) => !isNaN(value), {
        message: "betAmount must be a valid number",
      }),
  })
  .refine(({ startDate, endDate }) => endDate > startDate, {
    message: "endDate must be after startDate",
    path: ["endDate"],
  });
