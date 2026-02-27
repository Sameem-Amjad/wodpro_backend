import { z } from "zod";
import {
  GENDERS,
  HEIGHT_UNITS,
  LANGUAGES,
  WEIGHT_UNITS,
  WORKOUT_TYPES
} from "../../constants/enums.js";

export const emailValidator = z
  .string({
    required_error: "Email address is required",
    invalid_type_error: "Email address must be a string",
  })
  .trim()
  .toLowerCase()
  .email("Email address must be a valid email.");

export const passwordValidator = z
  .string({
    required_error: "Password is required",
    invalid_type_error: "Password must be a string",
  })
  .trim()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be at most 128 characters long.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/[0-9]/, "Password must contain at least one number.")
  .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.");

export const dobValidator = z
  .string({
    required_error: "Date of birth is required",
    invalid_type_error: "Date of birth must be a string",
  })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be in YYYY-MM-DD format.")
  .refine(
    (dob) => {
      const date = new Date(dob);
      return !isNaN(date.getTime());
    },
    {
      message: "Invalid date provided.",
    }
  )
  .refine(
    (dob) => {
      const date = new Date(dob);
      const today = new Date();
      //18 years in milliseconds = 18 * 365.25 * 24 * 60 * 60 * 1000
      const adultDate = new Date(today.getTime() - 18 * 365.25 * 24 * 60 * 60 * 1000);
      return date <= adultDate;
    },
    {
      message: "You must be at least 18 years old.",
    }
  )
  .refine(
    (dob) => {
      const date = new Date(dob);
      const today = new Date();
      return date < today;
    },
    {
      message: "Date of birth must be in the past.",
    }
  );

export const genderValidator = z
  .string({
    required_error: "Gender is required",
    invalid_type_error: "Gender must be a string",
  })
  .trim()
  .toLowerCase()
  .refine((val) => GENDERS.includes(val), {
    message: "Gender must be 'male', 'female', 'prefer not to say' or 'other'.",
  });

export const phoneObjectValidator = z.object(
  {
    code: z
      .string({
        required_error: "Country code is required",
        invalid_type_error: "Country code must be a string",
      })
      .trim()
      .regex(
        /^\+\d{1,4}$/,
        "Country code must be in format like +1, +91, etc."
      ),
    number: z
      .string({
        required_error: "Phone number is required",
        invalid_type_error: "Phone number must be a string",
      })
      .trim()
      .regex(
        /^\d{5,13}$/,
        "Phone number must be a valid 5 to 13-digit number."
      ),
  },
  {
    required_error: "Phone number is required",
    invalid_type_error: "Phone number must be an object",
  }
);

export const countryValidator = z
  .string({
    required_error: "Country is required",
    invalid_type_error: "Country must be a string",
  })
  .trim()
  .toLowerCase();

export const cityValidator = z
  .string({
    required_error: "City is required",
    invalid_type_error: "City must be a string",
  })
  .trim()
  .toLowerCase().regex(/^[a-zA-Z\s]+$/, {
    message: "City must only contain letters and spaces.",
  });

export const postalCodeValidator = z
  .string({
    required_error: "Postal code is required",
    invalid_type_error: "Postal code must be a string",
  })
  .trim()
  .min(3, { message: "Postal code is too short." })
  .max(12, { message: "Postal code is too long." })
  .regex(/^[0-9]+$/, {
    message: "Postal code must be a number.",
  });

export const referralCodeValidator = z
  .string({
    required_error: "Referral code is required",
    invalid_type_error: "Referral code must be a string",
  })
  .trim()
  .length(6, { message: "Referral code must be exactly 6 characters." })
  .regex(/^[A-Za-z0-9]+$/, {
    message: "Referral code must only contain alphanumeric characters.",
  });

export const languageValidator = z
  .string({
    required_error: "Language is required",
    invalid_type_error: "Language must be a string",
  })
  .trim()
  .toLowerCase()
  .refine((val) => LANGUAGES.includes(val), {
    message: "Language must be 'english' or 'spanish'.",
  });

export const weightUnitValidator = z
  .string({
    required_error: "Weight unit is required",
    invalid_type_error: "Weight unit must be a string",
  })
  .trim()
  .toLowerCase()
  .refine((val) => WEIGHT_UNITS.includes(val), {
    message: "Weight unit must be 'kg' or 'pounds'.",
  });

export const heightUnitValidator = z
  .string({
    required_error: "Height unit is required",
    invalid_type_error: "Height unit must be a string",
  })
  .trim()
  .toLowerCase()
  .refine((val) => HEIGHT_UNITS.includes(val), {
    message: "Height unit must be 'cm' or 'feet'.",
  });

export const weightValidator = z
  .string({
    required_error: "Weight is required",
    invalid_type_error: "Weight must be a string",
  })
  .trim()
  .transform((val) => Number(val))
  .refine((val) => !isNaN(val), {
    message: "Weight must be a valid number.",
  })
  .refine((val) => val > 0, {
    message: "Weight must be greater than 0.",
  });

export const heightValidator = z
  .string({
    required_error: "Height is required",
    invalid_type_error: "Height must be a string",
  })
  .trim()
  .transform((val) => Number(val))
  .refine((val) => !isNaN(val), {
    message: "Height must be a valid number.",
  })
  .refine((val) => val > 0, {
    message: "Height must be greater than 0.",
  });

export const bioValidator = z
  .string({
    required_error: "Bio is required",
    invalid_type_error: "Bio must be a string",
  })
  .trim()
  .toLowerCase()
  .max(160, { message: "Bio must be at most 160 characters long." });

export const objectId = z
  .string({ required_error: "ObjectId is required" })
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format");

export const isoDate = z.preprocess(
  (v) => (typeof v === "string" || v instanceof Date ? new Date(v) : v),
  z.date({ required_error: "Invalid date" })
);

export const isoEndDate = z.preprocess(
  (v) => (typeof v === "string" || v instanceof Date ? new Date(v) : v),
  z.date({ required_error: "Invalid date" })
).optional();

export const phaseValidator = z
  .string({
    required_error: "Phase is required",
    invalid_type_error: "Phase must be a string",
  })
  .trim()
  .refine((val) => ["regular season", "playoff", "grand final"].includes(val.toLowerCase()), {
    message: "Phase must be 'Regular Season', 'Playoff', or 'Grand Final'.",
  }).optional();

export const categoryValidator = z
  .string({
    invalid_type_error: "Category must be a string",
  })
  .trim()
  .refine((val) =>
    [
      "rx individual m",
      "rx individual f",
      "master +40 individual m",
      "master +40 individual f",
      "intermediate individual m",
      "intermediate individual f",
      "scaled individual m",
      "scaled individual f",
      "hybrid individual m",
      "hybrid individual f",
      "intermediate pairs mm",
      "intermediate pairs mf",
      "scaled pairs mm",
      "scaled pairs mf",
      "intermediate teams mmmf",
      "scaled teams mmmf",
    ].includes(val.toLowerCase()),
    {
      message:
        "Category must be one of the allowed categories (e.g., 'RX Individual M', 'Scaled Pairs MM').",
    }
  )
  .optional();

export const titleValidator = z
  .string({
    invalid_type_error: "Title must be a string",
  })
  .trim()
  .min(2, { message: "Title must be at least 2 characters long." })
  .max(100, { message: "Title must be at most 100 characters long." })
  .optional();

export const workoutTypeValidator = z
  .string({
    required_error: "Workout type is required",
    invalid_type_error: "Workout type must be a string",
  })
  .trim()
  .refine((val) => WORKOUT_TYPES.includes(val), {
    message: "Workout type must be one of the allowed types.",
  })
  .optional();
