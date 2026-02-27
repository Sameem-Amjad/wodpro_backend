import express from "express";
import Paths from "../../../constants/Paths.js";
import { authenticate } from "../../../middlewares/auth.middleware.js";
import {
  categoryValidate,
  validate,
  validateFilePresence,
} from "../../../middlewares/validation.middleware.js";
import { asyncHandler } from "../../../utils/common/asyncHandler.js";
import { closedCategoryValidator, createTeamValidator } from "../validators/createTeam.validator.js";
import { uploadInterceptor } from "../../../utils/s3/index.js";
import { UPLOAD_PATHS } from "../../../utils/s3/uploadPaths.config.js";
import {
  handleCreateTeam,
  handleGetMyTeam,
  handleGetTeamNameList,
  handleGetTeamProfile,
  handleJoinTeam,
  handleRemoveMember,
  handleTeamUpdate,
  handleAdminAddMember
} from "../controllers/team.controller.js";
import { AttachActiveSeason } from "../../../middlewares/season.middleware.js";
import { updateTeamValidator } from "../validators/updateTeamValidator.js";
import { removeMemberValidator } from "../validators/removeMemberValidator.js";
import { getTeamRankingDetailsValidator } from "../validators/getTeamRankingDetails.validator.js";
import { authorize } from "../../../middlewares/authorize.middleware.js";
import { addMemberValidator } from "../validators/addMember.validator.js";

const router = express.Router();

router.get(Paths.Season.Test, (req, res) => {
  res.status(200).json({ message: "Team route is working" });
});

router.post(
  Paths.Team.Index,
  asyncHandler(authenticate),

  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.TEAM_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  validateFilePresence(["bannerPicture"]),
  // categoryValidate(closedCategoryValidator),
  validate(createTeamValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleCreateTeam)
);

router.post(
  `${Paths.Team.Join}/:teamId`,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleJoinTeam)
);

router.get(
  Paths.Team.Names,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetTeamNameList)
);

router.get(
  Paths.Team.Index,
  asyncHandler(authenticate),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleGetMyTeam)
);

router.patch(
  `${Paths.Team.Index}:teamId`,
  asyncHandler(authenticate),
  uploadInterceptor(
    [
      {
        fieldName: "bannerPicture",
        path: UPLOAD_PATHS.TEAM_BANNER_PICTURE,
        isPublic: true,
        maxCount: 1,
      },
    ],
    {
      fileSizeMB: 50,
      maxFiles: 1,
    }
  ),
  validate(updateTeamValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleTeamUpdate)
);

router.delete(
  Paths.Team.RemoveMember,
  asyncHandler(authenticate),
  validate(removeMemberValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleRemoveMember)
);

router.post(
  Paths.Team.RankingDetails,
  asyncHandler(authenticate),
  validate(getTeamRankingDetailsValidator),
  asyncHandler(handleGetTeamProfile)
);

router.patch(
  `${Paths.Admin.Base}${Paths.Team.AddMember}`,
  asyncHandler(authenticate),
  asyncHandler(authorize("superAdmin")),
  validate(addMemberValidator),
  asyncHandler(AttachActiveSeason),
  asyncHandler(handleAdminAddMember)
)

export default router;
