import { getActiveSeason } from "../modules/season/services/season.services.js";

export const AttachActiveSeason = async (req, res, next) => {
  const activeSeason = await getActiveSeason();
  if (activeSeason) {
    req.body.seasonId = activeSeason._id.toString();
    req.body.activeSeason = activeSeason;
  }

  next();
};
