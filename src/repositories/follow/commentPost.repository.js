import mongoose from "mongoose";
import PostComment from "../../models/PostComment.model.js";

export const createNewPostComment = async (payload) => {
  const newComment = await PostComment.create(payload);
  return newComment;
};

export const getPostCommentsFromDB = async (postId) => {
  const comments = await PostComment.aggregate([
    {
      $match: {
        post: new mongoose.Types.ObjectId(postId),
        parentComment: null,
      },
    },
    {
      $graphLookup: {
        from: "postcomments",
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "parentComment",
        as: "allReplies",
        restrictSearchWithMatch: {
          post: new mongoose.Types.ObjectId(postId),
        },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 1,
        post: 1,
        text: 1,
        parentComment: 1,
        createdAt: 1,
        updatedAt: 1,
        user: {
          _id: "$user._id",
          firstName: "$user.firstName",
          lastName: "$user.lastName",
          profilePicture: "$user.profilePicture",
        },
        allReplies: 1,
      },
    },
  ]);

  // Populate user for each reply manually
  for (const comment of comments) {
    const userIds = comment.allReplies.map((r) => r.user);
    const users = await mongoose
      .model("User")
      .find(
        { _id: { $in: userIds } },
        {
          _id: 1,
          firstName: 1,
          lastName: 1,
          profilePicture: 1,
        }
      )
      .lean();

    const userMap = {};
    users.forEach((u) => (userMap[u._id.toString()] = u));

    const replyMap = {};
    comment.allReplies.forEach((reply) => {
      const r = {
        _id: reply._id,
        post: reply.post,
        text: reply.text,
        parentComment: reply.parentComment?.toString(),
        createdAt: reply.createdAt,
        updatedAt: reply.updatedAt,
        user: userMap[reply.user?.toString()] || null,
        replies: [],
      };
      replyMap[r._id.toString()] = r;
    });

    const rootReplies = [];
    Object.values(replyMap).forEach((reply) => {
      if (reply.parentComment && replyMap[reply.parentComment]) {
        replyMap[reply.parentComment].replies.push(reply);
      } else {
        rootReplies.push(reply);
      }
    });

    comment.replies = rootReplies;
    delete comment.allReplies;
  }

  return comments;
};

export const deletePostCommentFromDB = async (commentId) => {
  const idsToDelete = [commentId];
  let index = 0;

  while (index < idsToDelete.length) {
    const currentBatch = idsToDelete.slice(index);
    const childComments = await PostComment.find(
      { parentComment: { $in: currentBatch } },
      "_id"
    ).lean();

    childComments.forEach((child) => idsToDelete.push(child._id.toString()));
    index = idsToDelete.length - childComments.length;
  }

  await PostComment.deleteMany({ _id: { $in: idsToDelete } });
};
