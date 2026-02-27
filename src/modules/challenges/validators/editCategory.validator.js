import { z } from "zod";
import { CHALLENGE_CATEGORIES_UNITS } from "../../../constants/enums.js";

export const editCategoryValidator = z
  .object({
    name: z
      .string({
        required_error: "Name is required",
        invalid_type_error: "Name must be a string",
      })
      .trim()
      .toLowerCase(),
    unit: z.enum(CHALLENGE_CATEGORIES_UNITS, {
      required_error: "Unit is required",
      invalid_type_error: "Unit must be a valid challenge category",
    }),
   categoryId: z
      .string({
        required_error: "Category ID is required",
      })  })
      
  .strict();
