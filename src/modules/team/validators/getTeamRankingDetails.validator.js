import { z } from "zod";
import { SEASON_PHASES } from "../../../constants/enums.js";

export const getTeamRankingDetailsValidator = z
  .object({
    phase: z
      .enum(SEASON_PHASES, {
        required_error: "Phase is required",
        invalid_type_error: "Phase must be valid",
      })
      .optional(),
    teamId: z.string({
      required_error: "User ID is required",
      invalid_type_error: "User ID must be a string",
    }),
    seasonId: z.string({
      required_error: "Season ID is required",
      invalid_type_error: "Season ID must be a string",
    }),
    wodId: z
      .string({
        required_error: "WOD ID is required",
        invalid_type_error: "WOD ID must be a string",
      })
      .optional(),
  })
  .refine(
    (data) => {
      const bothPresent = data.phase && data.wodId;
      const bothAbsent = !data.phase && !data.wodId;
      return bothPresent || bothAbsent;
    },
    {
      message: "Both 'phase' and 'wodId' must be provided together.",
      path: ["phase"], // this marks 'phase' as the field in error, can be changed
    }
  );
