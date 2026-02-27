import { z } from "zod";
import { passwordValidator, emailValidator } from "../../../utils/validators/index.js";

export const deleteAccountValidator = z
  .object({
    password: passwordValidator.optional(),
  })
  .strict();

export const deleteAccountByEmailValidator = z
  .object({
    email: emailValidator,
  })
  .strict();
