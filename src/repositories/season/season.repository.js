import Season from "../../models/season.model.js";

export const getActiveSeasonFromDB = async () => {
  const now = new Date();

  const season = await Season.findOne({
    startDate: { $lte: now },
    endDate: { $gte: now },
    deleted: { $ne: true },
  });

  return season;
};

export const createNewSeasonInDB = async (data) => {
  const season = await Season.create({
    ...data,
  });
  return season;
};

export const updateSeasonInDB = async (id, data) => {
  const season = await Season.findByIdAndUpdate(id, data, {
    new: true,
  });
  return season;
};

export const getAllSeasonsFromDB = async () => {
  const seasons = await Season.find({}).sort({ isActive: -1 });
  return seasons;
};

export const getSeasonByIdFromDB = async (id) => {
  const season = await Season.findById(id);
  return season;
};
