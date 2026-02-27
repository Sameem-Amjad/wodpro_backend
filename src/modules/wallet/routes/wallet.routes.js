import express from "express";
import Paths from "../../../constants/Paths.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { getWalletDetails, handleWithdrawRequest, getPaymentMethods } from "../controllers/wallet.controllers.js";

const router = express.Router();

router.get(
    Paths.Wallet.Me,
    asyncHandler(authenticate),
    asyncHandler(getWalletDetails),
)

router.post(
    Paths.Wallet.Withdraw,
    asyncHandler(authenticate),
    // validate(),
    asyncHandler(handleWithdrawRequest)
)

router.get(
    Paths.Wallet.PaymentMethods,
    asyncHandler(authenticate),
    asyncHandler(getPaymentMethods),
)


export default router;

