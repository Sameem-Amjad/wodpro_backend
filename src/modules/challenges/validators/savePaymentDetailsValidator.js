import { z } from "zod";
import { PAYMENT_STATUS } from "../../../constants/enums.js";
import { objectId } from "../../../utils/validators/index.js";

export const savePaymentDetailsValidator = z.object({
  amount: z
    .number({
      required_error: "Amount is required",
    })
    .positive("Amount must be a positive number"),
  paymentIntent: z
    .string({
      required_error: "Payment intent is required",
    })
    .min(1, "Payment intent must not be empty"),
  challenge: objectId,
  currency: z
    .string({
      required_error: "Currency is required",
    })
    .min(1, "Currency must not be empty")
    .toUpperCase(),
});
