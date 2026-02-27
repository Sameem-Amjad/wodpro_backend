import { z } from "zod";

export const updateResultValidator = z.object({
  videoUrls: z
    .object({
      workout: z
        .string()
        .url({ message: "Workout video must be a valid URL" })
        .optional(),
      instrument: z
        .string()
        .url({ message: "Instrument video must be a valid URL" })
        .optional(),
    })
    .optional(),
});

export default updateResultValidator;
