export const RANKING_RULES = {
  WEIGHTLIFTING: {
    male: {
      "Back Squat (1RM)": [
        { min: 150, label: "RX" },
        { min: 100, max: 149, label: "Intermediate" },
        { min: 60, max: 99, label: "Scaled" },
      ],
      "Deadlift (1RM)": [
        { min: 200, label: "RX" },
        { min: 150, max: 199, label: "Intermediate" },
        { min: 80, max: 149, label: "Scaled" },
      ],
      "Clean & Jerk (1RM)": [
        { min: 120, label: "RX" },
        { min: 80, max: 119, label: "Intermediate" },
        { min: 40, max: 79, label: "Scaled" },
      ],
      "Snatch (1RM)": [
        { min: 90, label: "RX" },
        { min: 60, max: 89, label: "Intermediate" },
        { min: 30, max: 59, label: "Scaled" },
      ],
      "Strict Press (1RM)": [
        { min: 70, label: "RX" },
        { min: 50, max: 69, label: "Intermediate" },
        { min: 30, max: 49, label: "Scaled" },
      ],
    },
    female: {
      "Back Squat (1RM)": [
        { min: 110, label: "RX" },
        { min: 70, max: 109, label: "Intermediate" },
        { min: 40, max: 69, label: "Scaled" },
      ],
      "Deadlift (1RM)": [
        { min: 130, label: "RX" },
        { min: 100, max: 129, label: "Intermediate" },
        { min: 50, max: 99, label: "Scaled" },
      ],
      "Clean & Jerk (1RM)": [
        { min: 80, label: "RX" },
        { min: 50, max: 79, label: "Intermediate" },
        { min: 30, max: 49, label: "Scaled" },
      ],
      "Snatch (1RM)": [
        { min: 60, label: "RX" },
        { min: 40, max: 59, label: "Intermediate" },
        { min: 20, max: 39, label: "Scaled" },
      ],
      "Strict Press (1RM)": [
        { min: 50, label: "RX" },
        { min: 35, max: 49, label: "Intermediate" },
        { min: 20, max: 34, label: "Scaled" },
      ],
    },
  },
  GYMNASTICS: {
    default: {
      "Pull-ups": [
        { min: 16, label: "RX" },
        { min: 6, max: 15, label: "Intermediate" },
        { max: 5, label: "Scaled" },
      ],
      "Chest-to-Bar": [
        { min: 15, label: "RX" },
        { min: 6, max: 14, label: "Intermediate" },
        { max: 5, label: "Scaled" },
      ],
      "Muscle-ups": [
        { min: 20, label: "RX" },
        { min: 6, max: 19, label: "Intermediate" },
        { max: 5, label: "Scaled" },
      ],
      "Handstand Push-ups estricto": [
        { min: 20, label: "RX" },
        { min: 6, max: 19, label: "Intermediate" },
        { max: 5, label: "Scaled" },
      ],
      "Handstand Walk": [
        { min: 25, label: "RX" },
        { min: 6, max: 24, label: "Intermediate" },
        { max: 5, label: "Scaled" },
      ],
    },
  },
  CARDIO: {
    default: {
      "500m Remo": [
        { max: 90, label: "RX" },
        { min: 91, max: 120, label: "Intermediate" },
        { min: 121, label: "Scaled" },
      ],
      "2km Remo": [
        { max: 405, label: "RX" },
        { min: 406, max: 450, label: "Intermediate" },
        { min: 451, label: "Scaled" },
      ],
      "Assault Bike 50 cal": [
        { max: 105, label: "RX" },
        { min: 106, max: 165, label: "Intermediate" },
        { min: 166, label: "Scaled" },
      ],
    },
  },
  "REFERENCE WODS": {
    default: {
      "Fran (21-15-9 Thruster 43/29 kg + Pull-ups)": [
        { max: 240, label: "RX" },
        { min: 241, max: 600, label: "Intermediate" },
        { min: 601, label: "Scaled" },
      ],
      "Grace (30 Clean & Jerk 61/43 kg)": [
        { max: 120, label: "RX" },
        { min: 121, max: 300, label: "Intermediate" },
        { min: 301, label: "Scaled" },
      ],
      "Helen (3 rondas: 400m run, 21 KB swings 24/16 kg, 12 pull-ups)": [
        { max: 480, label: "RX" },
        { min: 481, max: 840, label: "Intermediate" },
        { min: 841, label: "Scaled" },
      ],
      "Annie (50-40-30-20-10 Double Unders + Sit-ups)": [
        { max: 420, label: "RX" },
        { min: 421, max: 720, label: "Intermediate" },
        { min: 721, label: "Scaled" },
      ],
    },
  },
};
