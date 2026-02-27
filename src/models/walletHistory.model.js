import mongoose from "mongoose";
import { EARNING_CATEGORIES } from "../constants/enums.js";
const { Schema } = mongoose;

const walletHistorySchema = new Schema({
    walletId: { type: Schema.Types.ObjectId, ref: "Wallet", required: true },
    amount: { type: Number, required: true },
    oldBalance: { type: Number, required: true },
    newBalance: { type: Number, required: true },
    paymentMethodId: {
        type: Schema.Types.ObjectId, ref: "PaymentMethod",
        // required: function () {
        //     return this.type === 'redeem' || this.type === 'in process';
        // }
    },
    type: { type: String, enum: ['earn', 'redeem', 'in process'], required: true },
    category: {
        type: String, required: true, enum: EARNING_CATEGORIES,
        required: function () { return this.type === 'earn'; }
    },
    approvedBy: {
        type: Schema.Types.ObjectId, ref: "Admin",
        required: function () { return this.type === 'redeem'; }
    },
    challengeId: {
        type: Schema.Types.ObjectId,
        ref: "Challenge",
        required: function () { return this.category === 'challenge'; }
    }
}, { timestamps: true });

const WalletHistory = mongoose.model("WalletHistory", walletHistorySchema);
export default WalletHistory;