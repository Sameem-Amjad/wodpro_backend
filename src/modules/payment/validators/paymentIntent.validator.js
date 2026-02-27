import { z } from "zod";

export const createPaymentIntent = z
  .object({
    amount: z
      .string(
        { required_error: "amount is required" },
        { invalid_type_error: "amount must be a string" }
      )
      .trim()
      .transform((val) => Number(val))
      .refine((val) => !isNaN(val), {
        message: "Amount must be a valid number.",
      })
      .refine((val) => val > 0, {
        message: "Amount must be greater than zero.",
      }),
    currency: z
      .string({ required_error: "currency is required" })
      .min(3, { message: "currency must be at least 3 characters long" }),
    // metadata: z.object({}),
  })
  .strict();
