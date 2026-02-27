import { z } from "zod";
import {
  emailValidator,
  phoneObjectValidator,
} from "../../../utils/validators/index.js";

export const contactUsValidator = z
  .object({
    firstName: z
      .string({
        required_error: "First name is required",
        invalid_type_error: "First name must be a string",
      })
      .trim()
      .toLowerCase(),
    lastName: z
      .string({
        required_error: "Last name is required",
        invalid_type_error: "Last name must be a string",
      })
      .trim()
      .toLowerCase()
      .min(1, "Last name is required"),
    phoneNumber: phoneObjectValidator,
    email: emailValidator,
    reason: z
      .string({
        required_error: "Reason is required",
        invalid_type_error: "Reason must be a string",
      })
      .trim()
      .min(1, "Reason is required")
      .max(400, "Reason must be less than 400 characters"),
    message: z
      .string({
        required_error: "Message is required",
        invalid_type_error: "Message must be a string",
      })
      .trim()
      .min(1, "Message is required")
      .max(1000, "Message must be less than 1000 characters"),
  })
  .strict();
