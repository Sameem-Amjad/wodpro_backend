import {
  KETTLEBUCKS_ACTIVITIES,
  KETTLEBUCKS_PRIZES,
} from "../../../constants/enums.js";
import {
  getKettleBucksByFiltersFromDb,
  getKettleBucksByUserId,
  saveActivityLogInDB,
  saveSpinPrizeInDB,
} from "../../../repositories/kettlebucks/kettlebucks.repository.js";
import { createNotification } from "../../../repositories/notifications/notifications.repositories.js";
import { sendNotification } from "../../../services/notifications/oneSignal.notifications.js";

export const getMyKettleBucks = async (userId) => {
  let kettleBucks = await getKettleBucksByUserId(userId);
  if (!kettleBucks) {
    const error = new Error("KettleBucks data not found.");
    error.status = 404; // Not Found
    throw error;
  }

  kettleBucks.spinHistory = kettleBucks.spinHistory.map((history) => {
    return {
      ...history.toObject(),
      prize: KETTLEBUCKS_PRIZES[history.prize] || "Unknown",
    };
  });

  kettleBucks.activityLog = kettleBucks.activityLog.map((activity) => {
    return {
      ...activity.toObject(),
      prize: KETTLEBUCKS_ACTIVITIES[activity.activityType]?.label || "Unknown",
    };
  });

  return kettleBucks;
};

export const saveSpinPrize = async (data, userId) => {
  return await saveSpinPrizeInDB(data, userId);
};

export const saveActivityLog = async (userId, activityType, session) => {
  await saveActivityLogInDB(userId, activityType, session);

  const winningKettlebucks = KETTLEBUCKS_ACTIVITIES[activityType]?.value || 0;
  // create a notification for the user
  await createNotification({
    userId,
    title: "KettleBucks Activity",
    message: `You have earned ${winningKettlebucks} KettleBucks for ${KETTLEBUCKS_ACTIVITIES[activityType]?.label || "an activity"
      }.`,
    type: "info",
    notificationType: "kettlebucks",
  });


  sendNotification(
    "KettleBucks Activity",
    `You have earned ${winningKettlebucks} KettleBucks for ${KETTLEBUCKS_ACTIVITIES[activityType]?.label || "an activity"
    }.`,
    userId,
    {}
  );


};

export const getKettleBucksByFilters = async (season, searchName, page, limit) => {
  return await getKettleBucksByFiltersFromDb(season, searchName, page, limit);
}