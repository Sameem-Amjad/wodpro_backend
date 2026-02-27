import { wodpro_categories } from "../shared/data/wodproCategories.js";

export const GENDERS = ["male", "female", "other", "prefer not to say"];
export const WEIGHT_UNITS = ["kg", "pounds"];
export const HEIGHT_UNITS = ["cm", "feet"];
export const LANGUAGES = ["english", "spanish"];
export const AUTH_PROVIDERS = ["google", "apple", "email"];
export const WORKOUT_TYPES = ["For Time", "AMRAP", "EMOM", "WEIGHT", "BOTH"];
export const ADMIN_ROLES = ["admin", "superAdmin"];
export const COUPON_TYPES = ["percentage", "fixed"];
export const PROGRESS_EXERCISES_UNITS = ["kg", "secs", "reps"];
export const CHALLENGE_CATEGORIES_UNITS = ["kg", "reps", "time"];
export const CHALLENGE_ACTIONS = ["accepted", "declined"];
export const UPLOAD_TYPES = ["challenge", "wod", "instruction", "image"];
export const SEASON_PHASES = ["Regular Season", "Playoff", "Grand Final"];
export const SEASON_DIVISIONS = ["Diamond", "Platinum", "Bronze"];
export const KETTLEBUCK_PRIZE_STATUSES = ["Pending", "Completed"];
export const KETTLEBUCKS_ACTIVITIES = {
  COMPLETED_WOD: { label: "Completed WOD", value: 10 },
  FIRST_WEEK: { label: "WOD completed in first week", value: 20 },
  JOIN_CHALLENGE: { label: "Join Challenge", value: 30 },
  WIN_CHALLENGE: { label: "Win Challenge", value: 50 },
};

export const POSITIONS = ["1st Place", "2nd Place", "3rd Place"];

export const EARNING_CATEGORIES = ["challenge", "ranking"];
export const KETTLEBUCKS_PRIZES = {
  OFF_20: "20% off Next Season",
  TSHIRT: "T-Shirt",
  WRAPS: "Hand wraps",
  BONUS_50: "+50 KettleBucks Bonus",
  OFF_50: "50% off Next Season",
  TRY_AGAIN: "Try Again",
};

export const SCORING_MULTIPLIERS = {
  "Regular Season": 1,
  Playoff: 1.5,
  "Grand Final": 2,
};

export const COUPON_APPLICABLE_TO = [
  "League Registration",
  "Challenges",
  "Programs",
];
export const PAYMENT_FOR = [
  "League Registration",
  "Challenge",
  "Program",
  "Team Member Removal",
];
export const PARTICIPATION_CATEGORIES = wodpro_categories.map(
  (category) => category.label
);
export const PARTICIPATION_TYPES = ["Individual", "TeamOwner", "TeamMember"];
export const PAYMENT_STATUS = [
  "pending",
  "completed",
  "failed",
  "refunded",
  "disputed",
  "canceled",
];

export const PROGRESS_CATEGORIES = {
  WEIGHTLIFTING: {
    unit: "kg",
    exercises: [
      "Back Squat (1RM)",
      "Deadlift (1RM)",
      "Clean & Jerk (1RM)",
      "Snatch (1RM)",
      "Strict Press (1RM)",
    ],
  },
  GYMNASTICS: {
    unit: "reps",
    exercises: [
      "Pull-ups",
      "Chest-to-Bar",
      "Muscle-ups",
      "Handstand Push-ups estricto",
      "Handstand Walk",
    ],
  },
  CARDIO: {
    unit: "secs",
    exercises: ["500m Remo", "2km Remo", "Assault Bike 50 cal"],
  },
  "REFERENCE WODS": {
    unit: "secs",
    exercises: [
      "Fran (21-15-9 Thruster 43/29 kg + Pull-ups)",
      "Grace (30 Clean & Jerk 61/43 kg)",
      "Helen (3 rondas: 400m run, 21 KB swings 24/16 kg, 12 pull-ups)",
      "Annie (50-40-30-20-10 Double Unders + Sit-ups)",
    ],
  },
};

export const PROGRESS_CATEGORIES_NAMES = Object.keys(PROGRESS_CATEGORIES);
