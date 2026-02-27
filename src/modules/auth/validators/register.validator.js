import { z } from "zod";
import {
  emailValidator,
  passwordValidator,
} from "../../../utils/validators/index.js";

export const registerValidator = z
  .object({
    email: emailValidator,
    password: passwordValidator,
    verificationToken: z.string(
      { required_error: "Verification token is required" },
      { invalid_type_error: "Verification token must be a string" }
    ),
  })
  .strict();
