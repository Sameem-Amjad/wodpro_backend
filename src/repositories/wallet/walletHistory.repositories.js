import WalletHistory from "../../models/walletHistory.model.js";
import Wallet from "../../models/wallet.model.js";
import PaymentMethod from "../../models/paymentMethod.model.js";

export const updateWalletHistory = async (walletHistoryId, walletId, updateData, session) => {
    let walletHistory = await WalletHistory.findByIdAndUpdate(walletHistoryId, updateData, { new: true, session });
    if (!walletHistory) {
        walletHistory = new WalletHistory({ walletId, ...updateData });
        await walletHistory.save({ session });
    }
    return walletHistory;
}

export const getWalletHistory = async (walletId) => {
    return await WalletHistory.find({ walletId }).select("_id amount createdAt category type paymentMethodId").sort({ createdAt: -1 });
}

export const getSingleWalletHistory = async (walletHistoryId) => {
    return await WalletHistory.findById(walletHistoryId);
}

export const getUsersPaymentRequestsFromDB = async ({ page = 1, limit = 10, type }) => {
    const walletHistoryQuery = {};
    if (type) {
        walletHistoryQuery.type = type;
    }
    const skip = (page - 1) * limit;

    // Get paginated wallet history
    const paymentRequests = await WalletHistory.find(walletHistoryQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

    // For each history, get wallet amount and payment method details
    const results = await Promise.all(paymentRequests.map(async (history) => {
        // Get wallet balance
        const wallet = await Wallet.findById(history.walletId).lean();
        const walletAmount = wallet ? wallet.balance : 0;

        // Get payment method details (decrypt if needed)
        let paymentMethodDetails = null;
        if (history.paymentMethodId) {
            const paymentMethod = await PaymentMethod.findById(history.paymentMethodId);
            if (paymentMethod) {
                paymentMethodDetails = paymentMethod.decryptCardDetails
                    ? paymentMethod.decryptCardDetails()
                    : {
                        cardNumber: paymentMethod.cardNumber,
                        cardExpiry: paymentMethod.cardExpiry,
                        cardHolderName: paymentMethod.cardHolderName,
                    };
            }
        }

        return {
            // ...history,
            _id: history._id,
            amount: history.amount,
            walletId: history.walletId,
            paymentMethodId: history.paymentMethodId,
            createdAt: history.createdAt,
            type: history.type,
            walletAmount,
            ...paymentMethodDetails,
        };
    }));

    // Get total count for pagination
    const total = await WalletHistory.countDocuments(walletHistoryQuery);

    return {
        paymentRequests: results,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
    };
}