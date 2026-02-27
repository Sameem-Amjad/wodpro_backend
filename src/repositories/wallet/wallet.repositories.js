import Wallet from "../../models/wallet.model.js";

export const updateWallet = async ({ userId, updateData }, session) => {
    const wallet = await Wallet.findOneAndUpdate(
        { userId },
        updateData,
        { new: true, upsert: true, session }
    );
    return wallet;
};

export const getWallet = async (userId) => {
    return await Wallet.findOne({ userId }).select("_id balance");
}

export const getWalletById = async (walletId) => {
    return await Wallet.findById(walletId);
}