import mongoose from "mongoose";
import { ADMIN_ROLES } from "../constants/enums.js";
import { getPublicUrl } from "../utils/s3/index.js";
import { comparePassword } from "../utils/common/password.utils.js";
import { DEFAULT_IMAGES } from "../constants/common.js";

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      enum: ADMIN_ROLES,
    },
    profilePicture: {
      type: String,
      default: DEFAULT_IMAGES.AVATAR,
    },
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
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

// Optional: Add custom methods
adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
};

adminSchema.methods.getPublicData = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.password;
  delete obj.updatedAt;
  delete obj._id;
  delete obj.deleted;
  delete obj.deletedAt;
  delete obj.__v;
  return obj;
};

adminSchema.pre(/^find/, function (next) {
  this.where({ deleted: false });
  next();
});

adminSchema.methods.comparePassword = async function (password) {
  return comparePassword(password, this.password);
};

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
