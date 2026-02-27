import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { createSeasonValidator } from "../validators/season.validator.js";
import {
  handleCreateSeason,
  handleGetActiveSeason,
  handleGetAllSeasons,
  handleUpdateSeason,
} from "../controllers/season.controller.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";

const router = express.Router();

router.get(Paths.Season.Test, (req, res) => {
  res.status(200).json({ message: "season route is working" });
});

router.post(
  Paths.Season.Index,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  validate(createSeasonValidator),
  asyncHandler(handleCreateSeason)
);

router.get(
  Paths.Season.Active,
  asyncHandler(authenticate),
  authorize("superAdmin", "admin"),
  asyncHandler(handleGetActiveSeason)
);

router.get(
  Paths.Season.Index,
  asyncHandler(authenticate),
  asyncHandler(handleGetAllSeasons)
);

router.patch(
  `${Paths.Season.Index}:id`,
  asyncHandler(authenticate),
  authorize("superAdmin"),
  asyncHandler(handleUpdateSeason)
);

export default router;
