import { z } from "zod";
import { PARTICIPATION_CATEGORIES } from "../../../constants/enums.js";
import { cityValidator, countryValidator, dobValidator, genderValidator, phoneObjectValidator, postalCodeValidator } from "../../../utils/validators/index.js";

export const addMemberValidator = z.object({
    teamId: z.string().min(1, "Team ID is required"),
    category: z.enum(PARTICIPATION_CATEGORIES.filter(cat => !cat.includes("Individual")),
        {
            required_error: "Category is required",
            invalid_type_error: `Category must be one of ${PARTICIPATION_CATEGORIES.filter(cat => !cat.includes("Individual")).join(", ")}`,
        }),
    firstName: z
        .string({
            required_error: "First name is required",
            invalid_type_error: "First name must be a string",
        })
        .trim()
        .toLowerCase().regex(/^[a-zA-Z\s]+$/, "First name must contain only letters and spaces").min(1, "First name is required"),
    lastName: z
        .string({
            required_error: "Last name is required",
            invalid_type_error: "Last name must be a string",
        })
        .trim()
        .toLowerCase().regex(/^[a-zA-Z\s]+$/, "Last name must contain only letters and spaces").min(1, "Last name is required"),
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
        .trim()
        .toLowerCase()
        .min(1, "Box name is required"),
    isFeePaid: z.boolean({
        required_error: "isFeePaid is required",
        invalid_type_error: "isFeePaid must be a boolean",
    }).default(false),
});