import express from "express";
import Paths from "../../../constants/Paths.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import {
  handleCalculateGrandFinalPoints,
  handleCalculatePlayoffPoints,
  handleCalculateRegularSeasonPoints,
  handleGetAllRankings,
  handleUpdateRanking,
} from "../controllers/ranking.controllers.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";
import { getRankingsValidator } from "../validators/getRankings.validator.js";
import { validate } from "../../../middlewares/validation.middleware.js";

const router = express.Router();

router.post(
  Paths.Ranking.GetAllRankings,
  asyncHandler(authenticate),
  validate(getRankingsValidator),
  asyncHandler(handleGetAllRankings)
);

router.patch(
  Paths.Ranking.UpdateRanking,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleUpdateRanking)
);

router.post(
  Paths.Ranking.calculateRegularSeasonPoints,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleCalculateRegularSeasonPoints)
);

router.post(
  Paths.Ranking.calculatePayoffPoints,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleCalculatePlayoffPoints)
);

router.post(
  Paths.Ranking.calculateGrandFinalPoints,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleCalculateGrandFinalPoints)
);

router.post(
  Paths.Ranking.GetWebRankings,
  // asyncHandler(authenticate),
  validate(getRankingsValidator),
  asyncHandler(handleGetAllRankings)
);

export default router;
