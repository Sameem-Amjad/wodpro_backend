import { z } from "zod";
import { WORKOUT_TYPES } from "../../../constants/enums.js";

export const updateWorkoutValidator = z
  .object({
    title: z
      .string({
        required_error: "Title is required",
        invalid_type_error: "Title must be a string",
      })
      .min(1, "Title is required")
      .trim()
      .optional(),

    videoUrl: z
      .string({
        required_error: "Video URL is required",
        invalid_type_error: "Video URL must be a string",
      })
      .url("Video URL must be a valid URL")
      .trim()
      .optional(),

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
      })
      .optional(),

    startDate: z
      .string({
        required_error: "Start Date is required",
      })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "Start Date must be a valid date",
      })
      .optional(),

    endDate: z
      .string({
        required_error: "End Date is required",
      })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "End Date must be a valid date",
      })
      .optional(),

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
      })
      .optional(),

    description: z
      .string({
        required_error: "Description is required",
        invalid_type_error: "Description must be a string",
      })
      .min(1, "Description is required")
      .trim()
      .optional(),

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
      .nonempty("At least one exercise is required")
      .optional(),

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
      })
      .optional(),

    type: z
      .enum(WORKOUT_TYPES, {
        required_error: "Workout Type is required",
        invalid_type_error: "Type must be one of the defined workout types",
      })
      .optional(),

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
  })
  .superRefine((data, ctx) => {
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
  });
