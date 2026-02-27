import { z } from "zod";

export const updateSeasonValidator = z
  .object({
    name: z
      .string(
        { required_error: "Name is required" },
        { invalid_type_error: "Name must be a string" }
      )
      .optional(),
    startDate: z
      .string({ required_error: "Start Date is required" })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "Start Date must be a valid date",
      })
      .optional(),
    endDate: z
      .string({ required_error: "End Date is required" })
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "End Date must be a valid date",
      })
      .optional(),
  })
  .strict();
