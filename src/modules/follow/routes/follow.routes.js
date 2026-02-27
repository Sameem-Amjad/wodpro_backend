import express from "express";
import Paths from "../../../constants/Paths.js";

import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import { followValidator } from "../validators/follow.validator.js";
import {
  handleCreatePostComment,
  handleDeletePostComment,
  handleFollowRequest,
  handleGetPostComments,
  handleGetPostLikes,
  handleMyFollowingsPosts,
  handlePostLikeToggle,
  handleUnfollowRequest,
} from "../controllers/follow.controller.js";
import { createPostCommentValidator } from "../validators/createPostComment.validator.js";

const router = express.Router();

/**
 * Test route for authentication module
 * @route GET /api/user/test
 */
router.get(Paths.Follow.Test, (req, res) => {
  res.status(200).json({ message: "Follow route is working" });
});

router.post(
  Paths.Follow.Request,
  asyncHandler(authenticate),
  validate(followValidator),
  asyncHandler(handleFollowRequest)
);

router.patch(
  Paths.Follow.Delete,
  asyncHandler(authenticate),
  validate(followValidator),
  asyncHandler(handleUnfollowRequest)
);

router.get(
  Paths.Follow.MyFollowingsPosts,
  asyncHandler(authenticate),
  asyncHandler(handleMyFollowingsPosts)
);

router.post(
  `${Paths.Follow.Like}/:postId`,
  asyncHandler(authenticate),
  asyncHandler(handlePostLikeToggle)
);

router.get(
  `${Paths.Follow.Like}/:postId`,
  asyncHandler(authenticate),
  asyncHandler(handleGetPostLikes)
);

router.post(
  `${Paths.Follow.Comment}/:postId`,
  asyncHandler(authenticate),
  validate(createPostCommentValidator),
  asyncHandler(handleCreatePostComment)
);

router.get(
  `${Paths.Follow.Comment}/:postId`,
  asyncHandler(authenticate),
  asyncHandler(handleGetPostComments)
);

router.delete(
  `${Paths.Follow.Comment}/:commentId`,
  asyncHandler(authenticate),
  asyncHandler(handleDeletePostComment)
);

export default router;
