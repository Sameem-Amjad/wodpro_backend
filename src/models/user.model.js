import mongoose from "mongoose";
import {
  AUTH_PROVIDERS,
  GENDERS,
  HEIGHT_UNITS,
  LANGUAGES,
  WEIGHT_UNITS,
} from "../constants/enums.js";
import { comparePassword } from "../utils/common/password.utils.js";

const userSchema = new mongoose.Schema(
  {
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    authProvider: {
      type: String,
      enum: AUTH_PROVIDERS,
      default: "email",
    },
    appleId: {
      type: String,
      trim: true,
    },
    googleId: {
      type: String,
      trim: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    firstName: {
      type: String,
      trim: true,
      lowercase: true,
    },
    lastName: {
      type: String,
      trim: true,
      lowercase: true,
    },
    profilePicture: {
      type: String,
      trim: true,
    },
    bannerPicture: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: String,
      trim: true,
      lowercase: true,
    },
    gender: {
      type: String,
      enum: GENDERS,
    },
    phoneNumber: {
      code: {
        type: String,
        trim: true,
      },
      number: {
        type: String,
        trim: true,
      },
    },
    country: {
      type: String,
      trim: true,
      lowercase: true,
    },
    city: {
      type: String,
      trim: true,
      lowercase: true,
    },
    postalCode: {
      type: String,
      trim: true,
      lowercase: true,
    },
    boxName: {
      type: String,
      trim: true,
      lowercase: true,
    },
    referralCode: {
      type: String,
      trim: true,
      unique: true,
      select: false,
      sparse: true,
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      select: false,
    },
    language: {
      type: String,
      trim: true,
      enum: LANGUAGES,
      default: "english",
    },
    weightUnit: {
      type: String,
      enum: WEIGHT_UNITS,
      default: "kg",
    },
    heightUnit: {
      type: String,
      enum: HEIGHT_UNITS,
      default: "cm",
    },
    weight: {
      type: String,
      default: null,
    },
    height: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      trim: true,
      lowercase: true,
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
    division: {
      type: String,
      enum: ["Bronze", "Diamond", "Platinum"],
      default: null,
    }
  },
  {
    timestamps: true, // auto-manage createdAt and updatedAt
  }
);

// Optional: Add custom methods
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  user.id = user._id;
  delete user.__v;
  delete user._id;
  return user;
};

userSchema.methods.getPublicData = function () {
  const user = this.toObject();
  user.id = user._id;
  delete user.password;
  delete user.createdAt;
  delete user.updatedAt;
  delete user.authProvider;
  delete user.appleId;
  delete user.googleId;
  delete user.__v;
  delete user.deleted;
  delete user.deletedAt;
  delete user.referredBy;
  delete user.referralCode;

  return user;
};

userSchema.methods.getEmailNameAndProfilePicture = function () {
  const user = this.toObject();

  let age = new Date().getFullYear();
  if (user.dateOfBirth) {
    const birthYear = new Date(user.dateOfBirth).getFullYear();
    age = age - birthYear;
  }
  return {
    id: user._id,
    email: user.email,
    gender: user.gender,
    age,
    bio: user.bio,
    name: `${user.firstName} ${user.lastName}`,
    profilePicture: user.profilePicture,
  };
}

userSchema.pre(/^find/, function (next) {
  const filter = this.getFilter();

  // ✅ If you pass `withDeleted: true` → skip filtering completely (return both deleted & not deleted)
  if (filter.withDeleted) {
    delete filter.withDeleted;
    this.setQuery(filter);
  }
  // ✅ If you pass `onlyDeleted: true` → return only deleted users
  else if (filter.onlyDeleted) {
    delete filter.onlyDeleted;
    this.where({ deleted: true });
  }
  // ✅ Default → return only not-deleted users
  else {
    this.where({ deleted: false });
  }

  next();
});


userSchema.methods.comparePassword = async function (password) {
  return comparePassword(password, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
