import express from "express";
import Paths from "../../../constants/Paths.js";
import { IndividualParticipationValidator } from "../validators/IndividualParticipation.validator.js";
import { handleIndividualParticipation } from "../controllers/participation.controller.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { categoryValidate, validate } from "../../../middlewares/validation.middleware.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";

const router = express.Router();

router.get(Paths.Participation.Test, (req, res) => {
  res.status(200).json({ message: "participation route is working" });
});

router.post(
  Paths.Participation.Individual,
  asyncHandler(authenticate),
  // categoryValidate(IndividualParticipationValidator),
  validate(IndividualParticipationValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleIndividualParticipation)
);

export default router;
