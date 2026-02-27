import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { contactUsValidator } from "../validators/contactUs.validator.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { handleContactUsRequest } from "../controllers/contactUs.controller.js";

const router = express.Router();

router.get(Paths.ContactUs.Test, (req, res) => {
  res.status(200).json({ message: "contactUs route is working" });
});

router.post(
  Paths.ContactUs.Index,
  validate(contactUsValidator),
  asyncHandler(handleContactUsRequest)
);

export default router;
