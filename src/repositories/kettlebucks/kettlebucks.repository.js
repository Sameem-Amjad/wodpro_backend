import status from "http-status";
import Kettlebuck from "../../models/kettlebuck.model.js";
import { responseMessages } from "../../modules/kettlebucks/responses/kettlebucks.responses.js";
import { KETTLEBUCKS_ACTIVITIES } from "../../constants/enums.js";
import { getSeasonByIdFromDB } from "../season/season.repository.js";
import { getAllParticipations } from "../participation/participation.repository.js";

export const createKettleBucks = async (user) => {

  return await Kettlebuck.create({
    user: user,
  });
};

export const getKettleBucksByUserId = async (userId) => {
  return await Kettlebuck.findOne({ user: userId }).exec();
};

export const saveSpinPrizeInDB = async (data, userId) => {
  const kettleBucks = await getKettleBucksByUserId(userId);
  if (!kettleBucks) {
    const error = responseMessages.fail.NOT_FOUND;
    error.status = status.NOT_FOUND;
    throw error;
  }
  kettleBucks.kettlebucks -= 100; // Update kettlebucks count
  const spinPrize = {
    prize: data.prize,
    status:
      data.prize === "TRY_AGAIN" || data.prize === "BONUS_50"
        ? "Completed"
        : "Pending",
  };

  if (data.prize === "BONUS_50") {
    kettleBucks.kettlebucks += 50; // Add bonus kettlebucks
  }

  kettleBucks.spinHistory.push(spinPrize);
  await kettleBucks.save();
  return spinPrize;
};

export const saveActivityLogInDB = async (userId, activityType, session) => {
  const kettleBucks = await getKettleBucksByUserId(userId);
  if (!kettleBucks) {
    const error = responseMessages.fail.NOT_FOUND;
    error.status = status.NOT_FOUND;
    throw error;
  }

  const winningKettlebucks = KETTLEBUCKS_ACTIVITIES[activityType]?.value || 0;
  const activity = {
    activityType,
    kettlebucks: winningKettlebucks,
  };

  if (
    activityType === "FIRST_WEEK" ||
    activityType === "COMPLETED_WOD" ||
    activityType === "JOIN_CHALLENGE" ||
    activityType === "WIN_CHALLENGE"
  ) {
    kettleBucks.kettlebucks += winningKettlebucks;
  }

  kettleBucks.activityLog.push(activity);

  if (session) {
    await kettleBucks.save({ session });
  } else {
    await kettleBucks.save();
  }
  return activity;
};


export const getKettleBucksByFiltersFromDb = async (season, searchName, page, limit) => {
  let { allParticipants, total, totalPages, hasNextPage } = await getAllParticipations({ season, searchName, page, limit });
  let seasonDetails = await getSeasonByIdFromDB(season);
  let data = [];
  if (allParticipants && allParticipants.length > 0) {
    data = await Promise.all(
      allParticipants.map(async (participant) => {
        const totalKettlebucks = await Kettlebuck.aggregate([
          { $match: { user: participant.id } },
          { $group: { _id: null, total: { $sum: "$kettlebucks" } } },
        ]).then((result) => (result[0] ? result[0].total : 0));


        return {
          user: participant.id,
          firstName: participant.firstName || "",
          lastName: participant.lastName || "",
          email: participant.email || "",
          profilePicture: participant.profilePicture || "",
          kettlebucks: totalKettlebucks,
          season: seasonDetails.name,
          redeemedKettlebucks: 0, // Placeholder, implement logic if needed
        };
      })
    );
  }
  return {
    data: await Promise.all(data),
    total,
    page,
    limit,
    totalPages,
    hasNextPage
  };
}

export const createKettleBucksWithSession = async (userId, session) => {
  return await Kettlebuck.create([{
    user: userId,
  }], { session });
}