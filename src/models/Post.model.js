import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkoutSubmission",
      required: true,
    },

    // Polymorphic owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "ownerModel",
    },
    ownerModel: {
      type: String,
      required: true,
      enum: ["User", "Team"],
    },

    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
  }
);

postSchema.index({ submission: 1, owner: 1 }, { unique: true });

const Post = mongoose.model("Post", postSchema);
export default Post;
