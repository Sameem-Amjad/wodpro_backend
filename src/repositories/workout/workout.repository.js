import Workout from "../../models/workout.model.js";
import { getVideoThumbnailURL } from "../../utils/common/thumbnail.util.js";
import { getActiveUserParticipationFromDB } from "../participation/participation.repository.js";
import { getTeamRanking, getUserRanking } from "../ranking/ranking.repository.js";

export const createWorkoutInDB = async (data) => {
  const workout = await Workout.create(data);
  return workout;
};

export const getWorkoutsFromDB = async (seasonId) => {
  const workouts = await Workout.find({ season: seasonId })
    .populate("season")
    .sort({ createdAt: -1 });
  return workouts.map((workout) => {
    const jsonWorkout = workout.toJSON();
    jsonWorkout.season = workout.season?.name || null;

    jsonWorkout.thumbnail = workout.videoUrl
      ? getVideoThumbnailURL(workout.videoUrl)
      : null;
    return jsonWorkout;
  });
};

export const getAllWorkoutsBySeasonId = async (seasonId) => {
  let workouts = [];
  workouts = await Workout.find({ season: seasonId })
    .populate("season")
    .sort({ createdAt: -1 });
  return workouts.map((workout) => {
    const jsonWorkout = workout.toJSON();
    jsonWorkout.season = workout.season?.name || null;

    jsonWorkout.thumbnail = workout.videoUrl
      ? getVideoThumbnailURL(workout.videoUrl)
      : null;

    return jsonWorkout;
  });
}

export const getAllWorkoutsFromDB = async (seasonId, isActive) => {
  let workouts = [];

  if (seasonId) {
    workouts = await Workout.find({ season: seasonId, isActive: isActive })
      .populate("season")
      .sort({ createdAt: -1 });
  } else {
    workouts = await Workout.find().populate("season").sort({ createdAt: -1 });
  }

  return workouts.map((workout) => {
    const jsonWorkout = workout.toJSON();
    jsonWorkout.season = workout.season?.name || null;

    jsonWorkout.thumbnail = workout.videoUrl
      ? getVideoThumbnailURL(workout.videoUrl)
      : null;

    return jsonWorkout;
  });
};

export const getWorkoutByIdFromDB = async (id) => {
  const workout = await Workout.findById(id).populate("season");

  return workout;
};

export const updateWorkoutInDB = async (id, data) => {
  if (data.type !== "EMOM") {
    data.work = null;
    data.rest = null;
    data.rounds = null;
  }
  const workout = await Workout.findByIdAndUpdate(id, data);
  return workout;
};

export const getCurrentLiveWorkoutFromDB = async (seasonId, userDivision, userId) => {
  const currentDate = new Date();

  let userRanking = await getUserRanking(userId);

  if (!userRanking) {
    const participation = await getActiveUserParticipationFromDB(seasonId, userId);

    if (participation?.team) {
      userRanking = await getTeamRanking(participation.team);
    }
  }

  const inGrandFinal =
    userRanking?.phases?.find(p => p.phase === "Playoff")?.inGrandFinal || false;

  const baseQuery = {
    startDate: { $lte: currentDate },
    endDate: { $gte: currentDate },
    isActive: true,
    season: seasonId
  };

  let query = { ...baseQuery };

  if (userDivision) {
    query = inGrandFinal
      ? { ...baseQuery, phase: "Grand Final" }
      : { ...baseQuery, division: userDivision, phase: { $ne: "Grand Final" } };
  } else {
    query.division = { $exists: false }; // Find workouts without a division
    query.phase = { $ne: "Grand Final" };
  }

  let liveWorkout = await Workout.findOne(query).populate("season");

  if (liveWorkout?.season) {
    liveWorkout = liveWorkout.toJSON();
    liveWorkout.season = liveWorkout.season.name;
  }

  return liveWorkout;
};

export const getWorkoutsThroughFilters = async ({ seasonId = "", phase = "", type = "", workOutStatus = "", searchName, page = 1, limit = 10 }) => {
  const filters = { deleted: false };

  if (seasonId) filters.season = seasonId;
  if (phase) filters.phase = phase;
  if (type) filters.type = type;
  if (workOutStatus === true) {
    filters.isActive = true;
    filters.deleted = false;
  } else if (workOutStatus === false) {
    filters.isActive = false;
    filters.deleted = true;
  }
  if (searchName) filters.title = { $regex: searchName, $options: 'i' };
  const workouts = await Workout.findWithDeleted(filters).populate("season")
    .skip((page - 1) * limit)
    .limit(limit);
  const total = await Workout.countDocuments(filters);
  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  return { workouts, total, totalPages, hasNext, currentPage: page };
};

export const getNumberOfWorkoutsInPhase = async (phase, seasonId) => {
  const count = await Workout.countDocuments({ phase: phase, season: seasonId });
  return count;
}

// Fetch multiple active workouts
export const getActiveWorkoutsFromDB = async (seasonId) => {
  let workouts = await Workout.find({ season: seasonId })
    .populate("season");
  return workouts;
};