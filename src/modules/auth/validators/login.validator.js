import { z } from "zod";
import {
  emailValidator,
  passwordValidator,
} from "../../../utils/validators/index.js";

export const loginValidator = z
  .object({
    email: emailValidator,
    password: passwordValidator,
  })
  .strict();
