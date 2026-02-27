import express from "express";
import Paths from "../../../constants/Paths.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";
import {
  handleCreatePaymentIntent,
  handleGetMyParticipationFee,
  handleSavePaymentDetails,
} from "../controllers/payment.controller.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { createPaymentIntent } from "../validators/paymentIntent.validator.js";

const router = express.Router();

router.get(Paths.Payment.Test, (req, res) => {
  res.status(200).json({ message: "payment route is working" });
});

router.get(
  Paths.Payment.GetUserParticipationFee,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetMyParticipationFee)
);

router.post(
  Paths.Payment.CreatePaymentIntent,
  validate(createPaymentIntent),
  asyncHandler(authenticate),
  asyncHandler(handleCreatePaymentIntent)
);

router.post(
  Paths.Payment.SavePaymentDetails,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleSavePaymentDetails)
);

export default router;
