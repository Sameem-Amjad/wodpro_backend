import { z } from "zod";
import {
  emailValidator,
  passwordValidator,
} from "../../../utils/validators/index.js";

export const adminLoginValidator = z
  .object({
    email: emailValidator,
    password: passwordValidator,
  })
  .strict();
