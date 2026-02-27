import { boolean, z } from "zod";
import {
  bioValidator,
  cityValidator,
  countryValidator,
  dobValidator,
  genderValidator,
  heightUnitValidator,
  heightValidator,
  languageValidator,
  phoneObjectValidator,
  postalCodeValidator,
  weightUnitValidator,
  weightValidator,
} from "../../../utils/validators/index.js";

export const updateProfileValidator = z
  .object({
    firstName: z
      .string({
        required_error: "First name is required",
        invalid_type_error: "First name must be a string",
      })
      .trim().regex(/^[a-zA-Z\s]+$/, { message: "First name must contain only letters and spaces" })
      .toLowerCase().optional(),
    lastName: z
      .string({
        required_error: "Last name is required",
        invalid_type_error: "Last name must be a string",
      }).regex(/^[a-zA-Z\s]+$/, { message: "Last name must contain only letters and spaces" })
      .trim()
      .toLowerCase().optional(),
    dateOfBirth: dobValidator.optional(),
    gender: genderValidator.optional(),
    phoneNumber: phoneObjectValidator.optional(),
    country: countryValidator.optional(),
    city: cityValidator.optional(),
    postalCode: postalCodeValidator.optional(),
    boxName: z
      .string({
        required_error: "Box name is required",
        invalid_type_error: "Box name must be a string",
      })
      .trim()
      .toLowerCase()
      .min(1, "Box name is required")
      .optional(),
    language: languageValidator.optional(),
    weightUnit: weightUnitValidator.optional(),
    heightUnit: heightUnitValidator.optional(),
    height: weightValidator.optional(),
    weight: heightValidator.optional(),
    bio: bioValidator.optional(),
    isPublic: z
      .enum(["true", "false"], {
        required_error: "Public profile status is required",
        invalid_type_error: "Public profile status must be a boolean",
      })
      .optional(),
  })
  .strict();
