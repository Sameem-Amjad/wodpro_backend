import mongoose from "mongoose";
import { encrypt, decrypt } from "../utils/crypto/crypto.js";
const { Schema } = mongoose;

const paymentMethodSchema = new Schema({

    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    accountNumber: { type: String, required: true },
    swiftCode: { type: String, required: true },
    ibanNumber: { type: String, required: true },
    accountHolderName: { type: String, required: true },
}, { timestamps: true });

paymentMethodSchema.pre('save', function (next) {
    // Here you can add logic to encrypt card details before saving
    this.accountNumber = encrypt(this.accountNumber);
    this.swiftCode = encrypt(this.swiftCode);
    this.accountHolderName = encrypt(this.accountHolderName);
    next();
});

paymentMethodSchema.methods.decryptCardDetails = function () {
    return {
        accountNumber: decrypt(this.accountNumber),
        swiftCode: decrypt(this.swiftCode),
        accountHolderName: decrypt(this.accountHolderName),
    };
}

const PaymentMethod = mongoose.model("PaymentMethod", paymentMethodSchema);
export default PaymentMethod;