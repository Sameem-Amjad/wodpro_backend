import mongoose from "mongoose";
import { COUPON_APPLICABLE_TO, COUPON_TYPES } from "../constants/enums.js";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: COUPON_TYPES,
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
      set: (v) => parseFloat(v.toFixed(2)),
    },
    maxRedemptions: {
      type: Number,
    },
    redemptionCount: {
      type: Number,
      default: 0,
    },
    validFrom: {
      type: Date,
    },
    validUntil: {
      type: Date,
    },
    applicableTo: {
      type: [String],
      enum: COUPON_APPLICABLE_TO,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    usedBy: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        redeemedAt: { type: Date, default: Date.now },
        appliedOn: {
          type: [String],
          enum: COUPON_APPLICABLE_TO,
          required: true,
        },
      },
    ],
    deleted: {
      type: Boolean,
      default: false,
      select: false,
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Optional: Add custom methods
couponSchema.methods.toJSON = function () {
  const data = this.toObject();
  data.id = data._id;
  delete data.__v;
  delete data._id;
  return data;
};

couponSchema.methods.getPublicData = function () {
  const data = this.toObject();
  data.id = data._id;
  delete data.__v;
  delete data.createdAt;
  delete data.updatedAt;
  delete data.deletedAt;
  delete data.deleted;
  delete data._id;
  return data;
};

couponSchema.pre(/^find/, function (next) {
  this.where({ deleted: false });
  next();
});

const Coupon = mongoose.model("Coupon", couponSchema);
export default Coupon;
