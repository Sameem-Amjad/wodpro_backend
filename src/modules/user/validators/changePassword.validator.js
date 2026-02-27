import { z } from "zod";
import { passwordValidator } from "../../../utils/validators/index.js";

export const changePasswordValidator = z
  .object({
    oldPassword: passwordValidator,
    newPassword: passwordValidator,
  })
  .strict();
