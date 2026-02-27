import { z } from "zod";
import { COUPON_TYPES } from "../../../constants/enums.js";

export const updateCouponValidator = z
  .object({
    code: z
      .string(
        { required_error: "Code is required" },
        { invalid_type_error: "Code must be a string" }
      )
      .min(1, "Code is required")
      .optional(),

    type: z
      .enum(COUPON_TYPES, {
        required_error: "Type is required",
        invalid_type_error: "Type must be a string",
      })
      .optional(),

    value: z
      .number({
        required_error: "Value is required",
        invalid_type_error: "Value must be a number",
      })
      .min(0, "Value must be greater than or equal to 0")
      .transform((val) => Number(val.toFixed(2)))
      .optional(),

    maxRedemptions: z
      .number({
        required_error: "Max Redemptions is required",
        invalid_type_error: "Max Redemptions must be a number",
      })
      .transform((val) => Math.round(val))
      .optional(),

    validFrom: z
      .string()
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "Valid From must be a valid date",
      })
      .optional(),

    validUntil: z
      .string()
      .transform((val) => new Date(val))
      .refine((val) => !isNaN(val.getTime()), {
        message: "Valid Until must be a valid date",
      })
      .optional(),

    applicableTo: z
      .array(z.string(), {
        required_error: "Applicable To is required",
        invalid_type_error: "Applicable To must be an array of strings",
      })
      .nonempty("Applicable To must not be empty")
      .optional(),

    isActive: z
      .boolean({
        required_error: "Is Active is required",
        invalid_type_error: "Is Active must be a boolean",
      })
      .optional(),
  })
  .strict();
