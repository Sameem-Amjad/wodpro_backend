import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { handleReferralDataRequest } from "../controllers/referral.controller.js";

const router = express.Router();

router.get(Paths.Referral.Test, (req, res) => {
  res.status(200).json({ message: "Referral route is working" });
});

router.get(
  Paths.Referral.Index,
  asyncHandler(authenticate),
  asyncHandler(handleReferralDataRequest)
);

export default router;
