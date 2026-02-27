import { z } from "zod";
import {
  emailValidator,
  passwordValidator,
} from "../../../utils/validators/index.js";

export const resetPasswordValidator = z
  .object({
    email: emailValidator,
    password: passwordValidator,
    verificationToken: z.string().min(1, "Verification token is required"),
  })
  .strict();
