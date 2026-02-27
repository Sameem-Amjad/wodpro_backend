import { z } from "zod";

export const deleteAdminValidator = z
  .object({
    adminId: z.string(
      { required_error: "Admin ID is required" },
      { invalid_type_error: "Admin ID must be a string" }
    ),
  })
  .strict();
