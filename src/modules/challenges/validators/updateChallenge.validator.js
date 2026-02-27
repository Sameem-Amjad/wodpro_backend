import { z } from "zod";
import { isoDate, objectId } from "../../../utils/validators/index.js";

/** ─────────────────────────────────────────
 *  Update Challenge Validator
 *  ─────────────────────────────────────────
 */
export const updateChallengeValidator = z
  .object({
    title: z
      .string()
      .trim()
      .transform((s) => s.toLowerCase())
      .optional(),

    description: z
      .string()
      .trim()
      .transform((s) => s.toLowerCase())
      .optional(),

    startDate: isoDate.optional(),
    endDate: isoDate.optional(),

    category: objectId.optional(),

    inviteAllUsers: z.boolean().optional(),

    addParticipants: z
      .array(objectId, {
        invalid_type_error: "Each user ID must be a valid ObjectId",
      })
      .optional(),

    removeParticipants: z
      .array(objectId, {
        invalid_type_error: "Each user ID must be a valid ObjectId",
      })
      .optional(),
  })
  .refine(
    ({ startDate, endDate }) => !(startDate && endDate) || endDate > startDate,
    {
      message: "endDate must be after startDate",
      path: ["endDate"],
    }
  );
