import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import responseMessages from "../responses/responseMessage.js";
import { getWalletDetailsByID, processWithdrawRequest, getPaymentMethodsByUserID } from "../services/wallet.services.js";
import { decrypt } from "../../../utils/crypto/crypto.js";
export const getWalletDetails = async (req, res) => {
    try {
        let userId = req.user._id;
        let result = await getWalletDetailsByID(userId);
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.WALLET_DETAILS_FETCHED,
            200
        );
    } catch (error) {
        ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR
        );
    }
}

export const handleWithdrawRequest = async (req, res) => {
    try {
        // Placeholder for withdraw request logic
        let userId = req.user._id;
        let { data } = req.body;
        data = JSON.parse(decrypt(data));
        let { amount, accountHolderName, accountNumber, ibanNumber, swiftCode, paymentMethodId } = data;
        let result = await processWithdrawRequest(userId, {
            amount,
            accountHolderName,
            accountNumber,
            ibanNumber,
            swiftCode,
            paymentMethodId

        });
        ResponseHandler.success(
            res,
            {},
            responseMessages.success.WITHDRAW_REQUEST_SUCCESS,
            200
        );
    } catch (error) {
        ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR
        );
    }
}

export const getPaymentMethods = async (req, res) => {
    try {
        let userId = req.user._id;

        let result = await getPaymentMethodsByUserID(userId);
        ResponseHandler.success(
            res,
            result,
            responseMessages.success.PAYMENT_METHODS_FETCHED,
            200
        );

    } catch (error) {
        ResponseHandler.fail(
            res,
            error.message || responseMessages.fail.SERVER_ERROR,
            error.status || status.INTERNAL_SERVER_ERROR
        );
    }
}