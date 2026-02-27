import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import {
  handleGetKettlebucks,
  handleSaveSpinRoulettePrize,
  handleGetKettlebucksByFilters
} from "../controllers/kettlebucks.controller.js";
import { saveSpinPrizeValidator, GetKettleBucksValidator } from "../validators/saveSpinPrize.validator.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";

const router = express.Router();

router.get(Paths.Kettlebucks.Test, (req, res) => {
  res.status(200).json({ message: "kettlebucks route is working" });
});

router.get(
  Paths.Kettlebucks.Index,
  asyncHandler(authenticate),
  asyncHandler(handleGetKettlebucks)
);

router.post(
  Paths.Kettlebucks.SpinPrize,
  asyncHandler(authenticate),
  validate(saveSpinPrizeValidator), // Assuming you have a validator for this
  asyncHandler(handleSaveSpinRoulettePrize)
);

router.post(
  `${Paths.Admin.Base}${Paths.Kettlebucks.GetKettleBucks}`,
  asyncHandler(authenticate),
  asyncHandler(authorize("admin", "superAdmin")),
  validate(GetKettleBucksValidator),
  asyncHandler(handleGetKettlebucksByFilters)
);

export default router;
