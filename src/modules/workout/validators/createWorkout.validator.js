import { z } from "zod";
import { SEASON_DIVISIONS, SEASON_PHASES, WORKOUT_TYPES } from "../../../constants/enums.js";

export const createWorkoutValidator = z
  .object({
    title: z
      .string({
        required_error: "Title is required",
        invalid_type_error: "Title must be a string",
      })
      .min(1, "Title is required")
      .trim(),

    number: z
      .string({
        required_error: "Number is required",
        invalid_type_error: "Number must be a string",
      })
      .trim()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val), {
        message: "Number must be a valid number.",
      })
      .refine((val) => val > 0, {
        message: "Number must be greater than 0.",
      }),

    videoUrl: z
      .string({
        required_error: "Video URL is required",
        invalid_type_error: "Video URL must be a string",
      })
      .url("Video URL must be a valid URL")
      .trim(),

    seasonId: z
      .string({
        required_error: "No season active currently",
      })
      .min(1, { message: "No season active currently" }),

    phase: z.enum(SEASON_PHASES, {
      required_error: "Phase is required",
      invalid_type_error: "Phase must be one of the defined season phases",
    }),

    activeSeason: z.object({
      startDate: z.date().transform((val) => new Date(val)),
      endDate: z.date().transform((val) => new Date(val)),
    }),

    startDate: z
      .string({
        required_error: "Start Date is required",
      })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "Start Date must be a valid date",
      }),

    endDate: z
      .string({
        required_error: "End Date is required",
      })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "End Date must be a valid date",
      }),

    maxDuration: z
      .string({
        required_error: "Max Duration is required",
        invalid_type_error: "Max Duration must be a string",
      })
      .trim()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val), {
        message: "Max Duration must be a valid number.",
      })
      .refine((val) => val > 0, {
        message: "Max Duration must be greater than 0.",
      }),

    description: z
      .string({
        required_error: "Description is required",
        invalid_type_error: "Description must be a string",
      })
      .min(1, "Description is required")
      .trim(),

    exercises: z
      .array(
        z
          .string({
            invalid_type_error: "Each exercise must be a string",
          })
          .min(1, "Exercise cannot be empty")
          .trim(),
        {
          required_error: "Exercises are required",
          invalid_type_error: "Exercises must be an array of strings",
        }
      )
      .nonempty("At least one exercise is required"),

    isActive: z
      .string({
        required_error: "isActive is required",
        invalid_type_error: "isActive must be a string",
      })
      .trim()
      .transform((val) => {
        if (val.toLowerCase() === "true") return true;
        if (val.toLowerCase() === "false") return false;
        throw new Error("isActive must be 'true' or 'false'");
      }),

    type: z.enum(WORKOUT_TYPES, {
      required_error: "Workout Type is required",
      invalid_type_error: "Type must be one of the defined workout types",
    }),

    // EMOM-specific fields (optional initially)
    work: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\d{1,2}:\d{2}$/.test(val),
        "Work must be in MM:SS format"
      ),

    rest: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\d{1,2}:\d{2}$/.test(val),
        "Rest must be in MM:SS format"
      ),

    rounds: z
      .string()
      .optional()
      .transform((val) => (val ? Number(val) : undefined))
      .refine((val) => val === undefined || (!isNaN(val) && val > 0), {
        message: "Rounds must be a number greater than 0",
      }),
    division: z.enum(SEASON_DIVISIONS, {
      required_error: "Division is required",
      invalid_type_error: "Division must be one of the defined season divisions",
    }).optional(),

  })
  .superRefine((data, ctx) => {
    const { startDate, endDate, activeSeason } = data;

    if (activeSeason) {
      const { startDate: seasonStart, endDate: seasonEnd } = activeSeason;

      if (startDate <= seasonStart || startDate >= seasonEnd) {
        ctx.addIssue({
          path: ["startDate"],
          code: z.ZodIssueCode.custom,
          message: "Start Date must be within the season period",
        });
      }

      if (endDate <= seasonStart || endDate >= seasonEnd) {
        ctx.addIssue({
          path: ["endDate"],
          code: z.ZodIssueCode.custom,
          message: "End Date must be within the season period",
        });
      }
    }

    // EMOM-specific conditional validation
    if (data.type === "EMOM") {
      if (!data.work) {
        ctx.addIssue({
          path: ["work"],
          code: z.ZodIssueCode.custom,
          message: "Work duration is required for EMOM",
        });
      }

      if (!data.rest) {
        ctx.addIssue({
          path: ["rest"],
          code: z.ZodIssueCode.custom,
          message: "Rest duration is required for EMOM",
        });
      }

      if (!data.rounds) {
        ctx.addIssue({
          path: ["rounds"],
          code: z.ZodIssueCode.custom,
          message: "Rounds are required for EMOM",
        });
      }

    }

    // Phase-specific: Division required for Playoff
    if (data.phase === "Playoff" && !data.division) {
      ctx.addIssue({
        path: ["division"],
        code: z.ZodIssueCode.custom,
        message: "Division is required for Playoff phase",
      });
    }
  });
