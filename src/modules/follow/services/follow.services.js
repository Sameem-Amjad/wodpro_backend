import status from "http-status";
import { responseMessages } from "../responses/responseMessages.js";
import {
  createFollow,
  deleteFollow,
  findFollow,
  getFollowings,
} from "../../../repositories/follow/follow.repository.js";
import { getMyFollowingsPostsFromDB } from "../../../repositories/follow/post.repository.js";
import {
  createPostLike,
  deletePostLike,
  getPostLike,
  getPostLikesDetails,
} from "../../../repositories/follow/likePost.repository.js";
import {
  createNewPostComment,
  deletePostCommentFromDB,
  getPostCommentsFromDB,
} from "../../../repositories/follow/commentPost.repository.js";
import { addSingleVideoThumbnail } from "../../../utils/common/thumbnail.util.js";

export const follow = async ({ user, team, follower }) => {
  const payload = {
    follower,
  };

  if (user) {
    payload.followingUser = user;
  } else if (team) {
    payload.followingTeam = team;
  }

  let follow = null;
  follow = await findFollow(payload);
  if (follow) {
    return follow;
  } else {
    follow = await createFollow(payload);
  }
  return follow;
};

export const unfollow = async ({ user, team, follower }) => {
  const payload = {
    follower,
  };

  if (user) {
    payload.followingUser = user;
  } else if (team) {
    payload.followingTeam = team;
  }

  let follow = await findFollow(payload);
  if (!follow) {
    const error = new Error(responseMessages.fail.FOLLOW_NOT_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  follow = await deleteFollow(payload);
  return {};
};

export const getMyFollowingsPosts = async (userId) => {
  // 1. Get all follows by this user
  const follows = await getFollowings(userId);

  // 2. Extract followed user/team IDs
  const followingUserIds = [];
  const followingTeamIds = [];

  follows.forEach((follow) => {
    if (follow.followingUser) {
      followingUserIds.push(follow.followingUser);
    }
    if (follow.followingTeam) {
      followingTeamIds.push(follow.followingTeam);
    }
  });

  const posts = await getMyFollowingsPostsFromDB(
    followingUserIds,
    followingTeamIds
  );

  const postsWithThumbnails = posts.map(addSingleVideoThumbnail);

  return {
    message: "This function should return posts from followed users",
    posts: postsWithThumbnails,
  };
};

export const togglePostLike = async ({ postId, userId }) => {
  let postLike = await getPostLike({ post: postId, user: userId });

  if (postLike) {
    await deletePostLike({ _id: postLike._id });
    return {
      liked: false,
    };
  } else {
    postLike = await createPostLike({ post: postId, user: userId });
    await postLike.save();
    return { liked: true };
  }
};

export const getPostLikes = async (postId) => {
  const likes = await getPostLikesDetails({ post: postId });

  return likes;
};

export const createPostComment = async ({
  postId,
  userId,
  comment,
  parentComment,
}) => {
  const commentData = {
    post: postId,
    user: userId,
    text: comment,
    parentComment: parentComment || null,
  };

  const newComment = await createNewPostComment(commentData);
  return newComment;
};

export const getPostComments = async (postId) => {
  const comments = await getPostCommentsFromDB(postId);

  return comments;
};

export const deletePostComment = async (commentId) => {
  const comment = await deletePostCommentFromDB(commentId);
  return {};
};
