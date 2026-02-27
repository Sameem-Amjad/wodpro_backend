import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/responseMessages.js";
import {
  createPostComment,
  deletePostComment,
  follow,
  getMyFollowingsPosts,
  getPostComments,
  getPostLikes,
  togglePostLike,
  unfollow,
} from "../services/follow.services.js";

export const handleFollowRequest = async (req, res) => {
  try {
    const { user, team } = req.body;

    const result = await follow({ user, team, follower: req.user._id });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.FOLLOW_REQUEST_PROCESSED,
      status.OK
    );
  } catch (error) {
    console.error("Error handling follow request:", error);
    return ResponseHandler.fail(
      res,
      responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUnfollowRequest = async (req, res) => {
  try {
    const { user, team } = req.body;

    const result = await unfollow({ user, team, follower: req.user._id });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.UNFOLLOW_REQUEST_PROCESSED,
      status.OK
    );
  } catch (error) {
    console.error("Error handling unfollow request:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleMyFollowingsPosts = async (req, res) => {
  const userId = req.user._id;
  try {
    // Assuming you have a service to get posts from followed users
    const posts = await getMyFollowingsPosts(userId);

    return ResponseHandler.success(
      res,
      posts,
      responseMessages.success.FOLLOWINGS_POSTS_FETCHED,
      status.OK
    );
  } catch (error) {
    console.error("Error fetching followings' posts:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handlePostLikeToggle = async (req, res) => {
  const { postId } = req.params;
  const userId = req.user._id;

  try {
    const result = await togglePostLike({ postId, userId });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POST_LIKE_TOGGLED,
      status.OK
    );
  } catch (error) {
    console.error("Error toggling post like:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetPostLikes = async (req, res) => {
  const { postId } = req.params;

  try {
    // Assuming you have a service to get likes for a post
    const likes = await getPostLikes(postId);

    return ResponseHandler.success(
      res,
      likes,
      responseMessages.success.POST_LIKES_FETCHED,
      status.OK
    );
  } catch (error) {
    console.error("Error fetching post likes:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleCreatePostComment = async (req, res) => {
  const { postId } = req.params;
  const { comment, parentComment } = req.body;
  const userId = req.user._id;

  try {
    // Assuming you have a service to create a comment on a post
    const result = await createPostComment({
      postId,
      userId,
      comment,
      parentComment,
    });

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POST_COMMENT_CREATED,
      status.CREATED
    );
  } catch (error) {
    console.error("Error creating post comment:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetPostComments = async (req, res) => {
  const { postId } = req.params;

  try {
    // Assuming you have a service to get comments for a post
    const comments = await getPostComments(postId);

    return ResponseHandler.success(
      res,
      comments,
      responseMessages.success.POST_COMMENTS_FETCHED,
      status.OK
    );
  } catch (error) {
    console.error("Error fetching post comments:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleDeletePostComment = async (req, res) => {
  const { commentId } = req.params;

  try {
    // Assuming you have a service to delete a comment on a post
    const result = await deletePostComment(commentId);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.POST_COMMENT_DELETED,
      status.OK
    );
  } catch (error) {
    console.error("Error deleting post comment:", error);
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};
