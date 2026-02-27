import mongoose from "mongoose";
import { PAYMENT_FOR, PAYMENT_STATUS } from "../constants/enums.js";
import { CURRENCY } from "../constants/common.js";

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: CURRENCY,
    },
    status: {
      type: String,
      enum: PAYMENT_STATUS,
      default: "pending",
    },
    type: { type: String, enum: PAYMENT_FOR, required: true },
    paymentIntent: {
      type: String,
    },
  },
  {
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment; 
