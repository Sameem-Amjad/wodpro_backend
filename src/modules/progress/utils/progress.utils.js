import { RANKING_RULES } from "./rankingRules.utils.js";

export function calculateRank(category, exercise, input, gender) {
  const categoryRules = RANKING_RULES[category];
  if (!categoryRules) return "Elite";

  const genderKey = category === "WEIGHTLIFTING" ? gender : "default";
  const exerciseRules = categoryRules[genderKey]?.[exercise];

  if (!exerciseRules) return "Elite";

  for (const rule of exerciseRules) {
    if (
      (rule.min === undefined || input >= rule.min) &&
      (rule.max === undefined || input <= rule.max)
    ) {
      return rule.label;
    }
  }

  return "Elite";
}

export const getScoreByRank = (rank) => {
  switch (rank) {
    case "RX":
      return 2;
    case "Intermediate":
      return 1;
    case "Scaled":
      return 0;
    default:
      return 0;
  }
};

export const getFinalRank = (score) => {
  if (score >= 0.0 && score <= 0.9) {
    return "Scaled";
  } else if (score >= 1.0 && score <= 1.4) {
    return "Intermediate";
  } else if (score >= 1.5 && score <= 2.0) {
    return "RX";
  } else {
    return "Elite";
  }
};

export const getExerciseRankAndScore = ({
  category,
  gender,
  exercise,
  input,
}) => {
  const rank = calculateRank(category, exercise, input, gender);
  const score = getScoreByRank(rank);
  return { rank, score: score };
};

// utils/newRankingSystem.js

export const getNewScoreByRank = (rankLabel) => {
  switch (rankLabel) {
    case "Elite":
      return 10; // > 10
    case "RX":
      return 9; // Range 7.1 - 9.9
    case "Intermediate":
      return 6.0; // Range 2.1 - 6.0
    case "Scaled":
      return 2.0; // Range 1.0 - 2.0
    default:
      return 0;
  }
};

export const getNewFinalRank = (avgScore) => {
  if (avgScore >= 10) return "Elite";
  if (avgScore >= 7.1) return "RX";
  if (avgScore >= 3.1) return "Intermediate";
  if (avgScore >= 1.0) return "Scaled";
  return "Unranked";
};