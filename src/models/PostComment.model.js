import mongoose from "mongoose";

const postCommentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PostComment",
      default: null,
    }, // for replies
  },
  {
    timestamps: true,
  }
);

postCommentSchema.index({ post: 1, createdAt: -1 });
const PostComment = mongoose.model("PostComment", postCommentSchema);

export default PostComment;
