import { z } from "zod";
import { emailValidator } from "../../../utils/validators/index.js";

export const emailAddressValidator = z
  .object({
    email: emailValidator,
  })
  .strict();

export const verifyEmailOtpValidator = z
  .object({
    email: emailValidator,
    otp: z
      .string()
      .min(6, "OTP must be 6 digits")
      .max(6, "OTP must be 6 digits"),
  })
  .strict();

export const loginWithGoogleValidator = z.object({
  idToken: z.string().min(1, "Google Auth Code is required"),
});
