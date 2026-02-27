import WalletHistory from "../../../models/walletHistory.model.js";
import { getPaymentMethodsByUserIdFromDB, saveCardPaymentRequest } from "../../../repositories/paymentMethod/paymentMethod.repositories.js";
import { getWallet } from "../../../repositories/wallet/wallet.repositories.js";
import { getWalletHistory, updateWalletHistory } from "../../../repositories/wallet/walletHistory.repositories.js";
import mongoose from "mongoose";

export const getWalletDetailsByID = async (userId) => {
    let wallet = await getWallet(userId);
    if (wallet) {
        let walletHistory = await getWalletHistory(wallet._id);
        walletHistory = walletHistory.filter(history => history.type !== 'earn');
        walletHistory = walletHistory.map(history => {
            return {
                _id: history._id,
                amount: history.amount,
                createdAt: history.createdAt,
                category: history.category,
                type: history.type === 'redeem' ? 'Accepted' : "Ongoing",
                paymentMethodId: history.paymentMethodId
            };
        });
        return {
            _id: wallet._id,
            balance: wallet.balance,
            walletHistory
        };
    }
    return {
        _id: null,
        balance: 0,
        walletHistory: []
    }
}

export const processWithdrawRequest = async (userId, withdrawData) => {

    let { amount } = withdrawData;
    let { paymentMethodId } = withdrawData;
    if (!amount || amount <= 0) {
        let { accountHolderName, accountNumber, ibanNumber, swiftCode } = withdrawData;
        if (accountHolderName && accountNumber && ibanNumber && swiftCode) {
            let saveCard = await saveCardPaymentRequest({
                userId,
                accountHolderName,
                accountNumber,
                ibanNumber,
                swiftCode
            }, null);
            if (saveCard) {
                return await getWalletDetailsByID(userId);
            }
        }
        throw new Error("Invalid amount");
    }
    let wallet = await getWallet(userId);
    if (!wallet) {
        throw new Error("Wallet not found for user");
    }
    if (wallet.balance < amount) {
        throw new Error("Insufficient balance");
    }
    // transaction logic to be implemented
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (amount > 0) {
            // check if there is ongoing already and the next amount withdraw request and ongoing amount is greator than the wallet.
            let history = await WalletHistory.find({ type: "in process" }).select("amount");
            let totalAmount = history.reduce((acc, curr) => acc + curr.amount, 0);
            totalAmount = totalAmount + amount;
            if (totalAmount > wallet.balance) {
                throw new Error("Insufficient balance including ongoing requests");
            }
        }
        // Log the transaction in wallet history
        let history = await updateWalletHistory(null, wallet._id, {
            amount: amount,
            oldBalance: wallet.balance,
            newBalance: wallet.balance,
            type: 'in process',
            paymentMethodId: paymentMethodId
        }, session);
        let { accountHolderName, accountNumber, ibanNumber, swiftCode } = withdrawData;
        if (history && !paymentMethodId && accountHolderName && accountNumber && ibanNumber && swiftCode) {
            await saveCardPaymentRequest({
                userId,
                accountHolderName,
                accountNumber,
                ibanNumber,
                swiftCode
            }, session);
        }
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }


    await session.commitTransaction();
    session.endSession();
    return await getWalletDetailsByID(userId);
}

export const getPaymentMethodsByUserID = async (userId) => {
    let paymentMethods = await getPaymentMethodsByUserIdFromDB(userId);
    return paymentMethods;
}