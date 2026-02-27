import { z } from "zod";
import { PROGRESS_CATEGORIES } from "../../../constants/enums.js";
import { PROGRESS_CATEGORIES_NAMES } from "../../../constants/enums.js";

export const addInputValidator = z
  .object({
    category: z
      .string({
        required_error: "Category is required",
        invalid_type_error: "Category must be a string",
      })
      .trim()
      .refine((val) => PROGRESS_CATEGORIES_NAMES.includes(val), {
        message: "Invalid category selected",
      }),

    exercise: z
      .string({
        required_error: "Exercise name is required",
        invalid_type_error: "Exercise name must be a string",
      })
      .trim(),

    input: z
      .number({
        required_error: "Input value is required",
        invalid_type_error: "Input must be a number",
      })
      .min(0, { message: "Input value must be a positive number" }),
  })
  .superRefine((data, ctx) => {
    const exercises = PROGRESS_CATEGORIES[data.category]?.exercises || [];

    if (!exercises.includes(data.exercise)) {
      ctx.addIssue({
        path: ["exercise"],
        message: "Invalid exercise for the selected category",
        code: z.ZodIssueCode.custom,
      });
    }
  });
