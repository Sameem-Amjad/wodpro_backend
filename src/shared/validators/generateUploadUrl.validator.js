import { z } from "zod";
import { UPLOAD_TYPES } from "../../constants/enums.js";

export const generateUploadUrlValidator = z
  .object({
    type: z.enum(UPLOAD_TYPES, {
      required_error: "Upload type is required",
      invalid_type_error: "Type must be one of: challenge or wod",
    }),
    challengeId: z.string().optional(),
    seasonId: z.string().optional(),
    wodId: z.string().optional(),
    userId: z.string().optional(),
    teamId: z.string().optional(),
    fileName: z.string({
      required_error: "File name is required",
      invalid_type_error: "File name must be a string",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.type === "challenge") {
      if (!data.challengeId)
        ctx.addIssue({
          path: ["challengeId"],
          code: z.ZodIssueCode.custom,
          message: "challengeId is required for challenge uploads",
        });
      if (!data.userId)
        ctx.addIssue({
          path: ["userId"],
          code: z.ZodIssueCode.custom,
          message: "userId is required for challenge uploads",
        });
    } else if (data.type === "wod") {
      if (!data.wodId)
        ctx.addIssue({
          path: ["wodId"],
          code: z.ZodIssueCode.custom,
          message: "wodId is required for WOD uploads",
        });
      if (!data.userId && !data.teamId)
        ctx.addIssue({
          path: ["userId/teamId"],
          code: z.ZodIssueCode.custom,
          message: "Either userId or teamId is required for WOD uploads",
        });
    }
  });
