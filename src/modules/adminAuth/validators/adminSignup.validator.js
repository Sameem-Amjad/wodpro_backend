import { z } from "zod";
import {
  emailValidator,
  passwordValidator,
} from "../../../utils/validators/index.js";

export const adminSignupValidator = z
  .object({
    email: emailValidator,
    password: passwordValidator,
    fullName: z
      .string({ required_error: "Full name is required" })
      .min(3, { message: "Full name must be at least 3 characters long" }),
    role: z.enum(["admin", "superAdmin"], {
      required_error: "Role is required",
      invalid_type_error: "Role must be either 'admin' or 'superAdmin'",
    }),
  })
  .strict();
