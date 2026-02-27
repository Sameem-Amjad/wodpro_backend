import mongoose from "mongoose";
import Post from "../../models/Post.model.js";

export const createNewPost = async (postData) => {
  const { submission } = postData;

  const post = await Post.findOneAndUpdate(
    { submission },
    { $setOnInsert: postData },
    {
      new: true,
      upsert: true,
    }
  );

  return post;
};

export const getMyFollowingsPostsFromDB = async (
  followingUserIds,
  followingTeamIds
) => {
  const posts = await Post.aggregate([
    {
      $match: {
        $or: [
          {
            owner: {
              $in: followingUserIds.map(
                (id) => new mongoose.Types.ObjectId(id)
              ),
            },
            ownerModel: "User",
          },
          {
            owner: {
              $in: followingTeamIds.map(
                (id) => new mongoose.Types.ObjectId(id)
              ),
            },
            ownerModel: "Team",
          },
        ],
      },
    },
    {
      $lookup: {
        from: "workoutsubmissions",
        localField: "submission",
        foreignField: "_id",
        as: "submission",
      },
    },
    { $unwind: "$submission" },
    {
      $lookup: {
        from: "workouts",
        localField: "submission.workout",
        foreignField: "_id",
        as: "workout",
      },
    },
    { $unwind: "$workout" },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "userOwner",
      },
    },
    {
      $lookup: {
        from: "teams",
        localField: "owner",
        foreignField: "_id",
        as: "teamOwner",
      },
    },
    {
      $unwind: {
        path: "$userOwner",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $unwind: {
        path: "$teamOwner",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "teamOwner.createdBy",
        foreignField: "_id",
        as: "teamCaptain",
      },
    },
    {
      $unwind: {
        path: "$teamCaptain",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: "postlikes",
        let: { postId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$post", "$$postId"] } } },
          { $count: "count" },
        ],
        as: "likesData",
      },
    },
    {
      $lookup: {
        from: "postcomments",
        let: { postId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$post", "$$postId"] } } },
          { $count: "count" },
        ],
        as: "commentsData",
      },
    },
    {
      $addFields: {
        likesCount: {
          $ifNull: [{ $arrayElemAt: ["$likesData.count", 0] }, 0],
        },
        commentsCount: {
          $ifNull: [{ $arrayElemAt: ["$commentsData.count", 0] }, 0],
        },
      },
    },

    {
      $project: {
        _id: 1,
        timeUploaded: "$createdAt",

        workoutTitle: "$workout.title",
        workoutType: "$workout.type",
        isWorkoutCompleted: "$submission.isCompleted",
        finalScore: "$submission.finalScore",
        workoutVideo: "$submission.videos.workout",

        firstName: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner.firstName",
            null,
          ],
        },
        lastName: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner.lastName",
            null,
          ],
        },
        profilePicture: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner.profilePicture",
            null,
          ],
        },
        city: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner.city",
            "$teamCaptain.city",
          ],
        },
        country: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner.country",
            "$teamCaptain.country",
          ],
        },

        teamName: {
          $cond: [{ $eq: ["$ownerModel", "Team"] }, "$teamOwner.name", null],
        },
        banner: {
          $cond: [{ $eq: ["$ownerModel", "Team"] }, "$teamOwner.banner", null],
        },

        ownerId: {
          $cond: [
            { $eq: ["$ownerModel", "User"] },
            "$userOwner._id",
            "$teamOwner._id",
          ],
        },

        // ✅ Real counts
        likesCount: "$likesCount",
        commentsCount: "$commentsCount",

        ownerModel: 1,
      },
    },

    { $sort: { timeUploaded: -1 } },
  ]);

  return posts;
};
