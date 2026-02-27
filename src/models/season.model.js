import mongoose from "mongoose";

const seasonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      unique: true,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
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
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field for isActive
seasonSchema.virtual("isActive").get(function () {
  const now = new Date();
  return this.startDate <= now && this.endDate >= now;
});

// Optional: Add custom methods
seasonSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  delete obj._id;
  return obj;
};

seasonSchema.methods.getPublicData = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  delete obj.createdAt;
  delete obj.updatedAt;
  delete obj._id;
  delete obj.deleted;
  delete obj.deletedAt;

  return obj;
};

seasonSchema.pre(/^find/, function (next) {
  this.where({ deleted: false });
  next();
});

const Season = mongoose.model("Season", seasonSchema);
export default Season;
