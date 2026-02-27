import { date, z } from "zod";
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
  referralCodeValidator,
  weightUnitValidator,
  weightValidator,
} from "../../../utils/validators/index.js";
import { PARTICIPATION_CATEGORIES } from "../../../constants/enums.js";

export const setupProfileValidator = z
  .object({
    firstName: z
      .string({
        required_error: "First name is required",
        invalid_type_error: "First name must be a string",
      })
      .trim().regex(/^[a-zA-Z\s]+$/, { message: "First name must contain only letters and spaces" })
      .toLowerCase(),
    lastName: z
      .string({
        required_error: "Last name is required",
        invalid_type_error: "Last name must be a string",
      }).regex(/^[a-zA-Z\s]+$/, { message: "Last name must contain only letters and spaces" })
      .trim()
      .toLowerCase()
      .min(1, "Last name is required"),
    dateOfBirth: dobValidator,
    gender: genderValidator,
    phoneNumber: phoneObjectValidator,
    country: countryValidator,
    city: cityValidator,
    postalCode: postalCodeValidator,
    boxName: z
      .string({
        required_error: "Box name is required",
        invalid_type_error: "Box name must be a string",
      })
      .trim()
      .toLowerCase()
      .min(1, "Box name is required"),
    referralCode: referralCodeValidator.optional(),
    language: languageValidator.optional(),
    weightUnit: weightUnitValidator.optional(),
    heightUnit: heightUnitValidator.optional(),
  })
  .strict();

const CLOSED_CATEGORIES = [
  "Master +40 Individual F",
  "RX Individual F",
  "Hybrid Individual M",
  "Hybrid Individual F",
];

export const closedCategoryIndividualValidator = z.object({
  category: z.enum(PARTICIPATION_CATEGORIES, {
    required_error: "Category is required",
    invalid_type_error: "Invalid category",
  }).refine(
    (val) => !CLOSED_CATEGORIES.includes(val),
    { message: "Participation for this category is closed" }
  ),
}).strict();


export const AddUserValidator = z.object({
  category: z.enum(PARTICIPATION_CATEGORIES.filter(cat => cat.includes("Individual")), {
    required_error: "Category is required",
    invalid_type_error: "Invalid category",
  }).refine(
    (val) => !CLOSED_CATEGORIES.includes(val),
    { message: "Participation for this category is closed" }
  ),
  firstName: z
    .string({
      required_error: "First name is required",
      invalid_type_error: "First name must be a string",
    })
    .trim()
    .toLowerCase().regex(/^[a-zA-Z\s]+$/, "First name must contain only letters and space").min(1, "First name is required"),
  lastName: z
    .string({
      required_error: "Last name is required",
      invalid_type_error: "Last name must be a string",
    })
    .trim()
    .toLowerCase().regex(/^[a-zA-Z\s]+$/, "Last name must contain only letters and space").min(1, "Last name is required"),
  email: z
    .string({
      required_error: "Email is required",
      invalid_type_error: "Email must be a string",
    }).regex(/^\S+@\S+\.\S+$/, "Invalid email address")
    .trim()
    .toLowerCase()
    .email("Invalid email address"),
  gender: genderValidator,
  dateOfBirth: dobValidator,
  phoneNumber: phoneObjectValidator.optional(),
  country: countryValidator,
  city: cityValidator.optional(),
  postalCode: postalCodeValidator.optional(),
  boxName: z
    .string({
      required_error: "Box name is required",
      invalid_type_error: "Box name must be a string",
    })
    .trim().regex(/^[a-zA-Z0-9\s]+$/, "Box name must only contain letters, numbers, and spaces.")
    .toLowerCase()
    .min(1, "Box name is required"),
  isFeePaid: z.boolean({
    required_error: "isFeePaid is required",
    invalid_type_error: "isFeePaid must be a boolean",
  }).default(false),
}).strict();