import { z } from "zod";
import { PARTICIPATION_CATEGORIES } from "../../../constants/enums.js";
import { emailValidator } from "../../../utils/validators/index.js";
import { wodpro_categories } from "../../../shared/data/wodproCategories.js";

export const ClosedCategories = [
  "Scaled Teams MMMF",
  "Intermediate Teams MMMF",
  "Scaled Pairs MF",
];
export const closedCategoryValidator = z.object({
  category: z.string().refine(
    (val) => !ClosedCategories.includes(val),
    {
      message: "Participation for this category is closed",
    }
  ),
});

export const createTeamValidator = z
  .object({
    name: z
      .string(
        { required_error: "Team name is required" },
        { invalid_type_error: "Team name must be a string" }
      )
      .toLowerCase(),
    category: z.enum(PARTICIPATION_CATEGORIES, {
      required_error: "Category is required",
      invalid_type_error: `Category must be one of ${PARTICIPATION_CATEGORIES.join(
        ", "
      )}`,
    }),
    invitations: z.array(emailValidator, {
      required_error: "Invitations are required",
      invalid_type_error: "Invitations must be an array of email addresses",
    }),
    isCaptainPayingFullFee: z
      .string({ required_error: "isCaptainPayingFullFee is required" })
      .transform((val) => val === "true")
      .refine((val) => typeof val === "boolean", {
        message: "isCaptainPayingFullFee must be a boolean",
      }),
  })
  .strict()
  .refine(
    (data) => {
      // Block participation for closed categories
      if (
        data.category === "Scaled Teams MMMF" ||
        data.category === "Intermediate Teams MMMF" ||
        data.category === "Scaled Pairs MF"
      ) {
        return false;
      }
      const groupSize =
        wodpro_categories.find((cat) => cat.label === data.category)
          ?.groupSize || 1;
      return data.invitations.length <= groupSize - 1;
    },
    (data) => {
      if (
        data.category === "Scaled Teams MMMF" ||
        data.category === "Intermediate Teams MMMF" ||
        data.category === "Scaled Pairs MF"
      ) {
        return {
          message: "Participation for this category is closed",
        };
      }
      const groupSize =
        wodpro_categories.find((cat) => cat.label === data.category)
          ?.groupSize || 1;
      return {
        message: `Number of invitations should be less than ${groupSize}`,
      };
    }
  );
