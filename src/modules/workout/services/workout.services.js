import status from "http-status";
import {
  createWorkoutInDB,
  getAllWorkoutsFromDB,
  getCurrentLiveWorkoutFromDB,
  getWorkoutByIdFromDB,
  updateWorkoutInDB,
  getActiveWorkoutsFromDB
} from "../../../repositories/workout/workout.repository.js";
import { responseMessages } from "../responses/workout.responses.js";
import { getActiveUserParticipationFromDB } from "../../../repositories/participation/participation.repository.js";
import {
  createWorkoutSubmissionInDB,
  getWorkoutSubmissionById,
  getWorkoutSubmissionFromDB,
} from "../../../repositories/workout/workoutSubmission.repository.js";
import { createNewPost } from "../../../repositories/follow/post.repository.js";
import { generateThumbnailJob } from "../../../utils/sqs/thumbnailJobQueue.js";
import { getVideoThumbnailURL } from "../../../utils/common/thumbnail.util.js";
import { saveActivityLog } from "../../kettlebucks/services/kettlebucks.services.js";
import { PARTICIPATION_CATEGORIES } from "../../../constants/enums.js";
import Participation from "../../../models/participation.model.js";
import Team from "../../../models/team.model.js";
import WorkoutSubmission from "../../../models/workoutSubmission.model.js";
import { getUserRanking } from "../../../repositories/ranking/ranking.repository.js";

export const createWorkout = async (data) => {
  return await createWorkoutInDB(data);
};

export const getAllWorkouts = async (seasonId) => {
  return await getAllWorkoutsFromDB(seasonId, false); // Assuming you have a function to get all workouts
};

export const updateWorkout = async (id, data) => {
  const workout = await getWorkoutByIdFromDB(id);

  if (!workout) {
    throw {
      status: status.NOT_FOUND,
      message: responseMessages.fail.WORKOUT_NOT_FOUND,
    };
  }

  const seasonStartDate = new Date(workout.season.startDate);
  const seasonEndDate = new Date(workout.season.endDate);
  if (data.startDate) {
    const startDate = new Date(data.startDate);
    if (startDate <= seasonStartDate || startDate >= seasonEndDate) {
      throw {
        status: status.BAD_REQUEST,
        message: responseMessages.fail.START_DATE_WITHIN_SEASON,
      };
    }
  } else if (data.endDate) {
    const endDate = new Date(data.endDate);
    if (endDate <= seasonStartDate || endDate >= seasonEndDate) {
      throw {
        status: status.BAD_REQUEST,
        message: responseMessages.fail.END_DATE_WITHIN_SEASON,
      };
    }
  }

  const updatedWorkout = await updateWorkoutInDB(id, data);
  updatedWorkout.season = workout.season.name;

  return updatedWorkout;
};

export const deleteWorkout = async (id) => {
  const workout = await getWorkoutByIdFromDB(id);

  if (!workout) {
    throw {
      status: status.NOT_FOUND,
      message: responseMessages.fail.WORKOUT_NOT_FOUND,
    };
  }

  const deletedWorkout = await workout.remove();

  if (!deletedWorkout) {
    throw {
      status: status.INTERNAL_SERVER_ERROR,
      message: responseMessages.fail.WORKOUT_DELETION_FAILED,
    };
  }

  return deletedWorkout;
};

// export const getCurrentLiveWorkout = async ({ seasonId, userId, userDivision }) => {
//   const workout = await getCurrentLiveWorkoutFromDB(seasonId, userDivision, userId);
//   let workOutPointsFromRanking = 0;
//   if (workout) {
//     let userRanking = await getUserRanking(userId);
//     if (userRanking?.phases?.length) {
//       workOutPointsFromRanking = userRanking.phases
//         .find(phase => phase?.phase === workout?.phase)?.workouts.find(wod => wod.workout.toString() == workout.id.toString())?.points;
//     }
//   }

//   const participation = await getActiveUserParticipationFromDB(
//     seasonId,
//     userId
//   );

//   if (!workout) {
//     const error = new Error(responseMessages.fail.NO_LIVE_WORKOUT);
//     error.status = status.NOT_FOUND;
//     throw error;
//   }
//   const workoutSubmissionPayload = {
//     season: seasonId,
//     workout: workout.id,
//   };
//   if (participation?.team) {
//     workoutSubmissionPayload.team = participation.team;
//   } else {
//     workoutSubmissionPayload.user = userId;
//   }

//   let workoutSubmission = await getWorkoutSubmissionFromDB(
//     workoutSubmissionPayload
//   )
//     .select("user finalScore createdAt  isCompleted videos judgeId judgeScore judgedAt userScore feedback")
//     .populate(
//       "submittedBy",
//       "firstName lastName email profilePicture"
//     ).lean();
//   if (workoutSubmission?.judgeId && workoutSubmission?.judgeScore && workoutSubmission?.judgedAt) {
//     workoutSubmission = {
//       ...workoutSubmission,
//       points: workOutPointsFromRanking,
//       status: "verified",
//     };
//   } else {
//     if (workoutSubmission !== null
//     ) {
//       workoutSubmission = {
//         ...workoutSubmission,
//         points: workOutPointsFromRanking,
//         status: "pending",
//         feedback: workoutSubmission?.feedback || "",
//       };

//     }
//   }
//   return {
//     ...workout,
//     submission: workoutSubmission,
//     thumbnail: workout?.videoUrl
//       ? getVideoThumbnailURL(workout.videoUrl)
//       : null,
//   };
// };

export const getCurrentLiveWorkout = async ({ seasonId, userId, userDivision }) => {

  // Run independent queries in parallel
  const [
    workout,
    participation,
    userRanking
  ] = await Promise.all([
    getCurrentLiveWorkoutFromDB(seasonId, userDivision, userId),
    getActiveUserParticipationFromDB(seasonId, userId),
    getUserRanking(userId)
  ]);

  if (!workout) {
    const error = new Error(responseMessages.fail.NO_LIVE_WORKOUT);
    error.status = status.NOT_FOUND;
    throw error;
  }

  let workOutPointsFromRanking = 0;

  if (userRanking?.phases?.length) {
    const phaseData = userRanking.phases.find(
      phase => phase?.phase === workout?.phase
    );

    const wodData = phaseData?.workouts?.find(
      wod => wod.workout.toString() === workout.id.toString()
    );

    workOutPointsFromRanking = wodData?.points || 0;
  }

  const workoutSubmissionPayload = {
    season: seasonId,
    workout: workout.id,
    ...(participation?.team
      ? { team: participation.team }
      : { user: userId })
  };

  let workoutSubmission = await getWorkoutSubmissionFromDB(
    workoutSubmissionPayload
  )
    .select("user finalScore createdAt isCompleted videos judgeId judgeScore judgedAt userScore feedback")
    .populate("submittedBy", "firstName lastName email profilePicture")
    .lean();

  if (workoutSubmission) {
    const isVerified =
      workoutSubmission.judgeId &&
      workoutSubmission.judgeScore &&
      workoutSubmission.judgedAt;

    workoutSubmission = {
      ...workoutSubmission,
      points: workOutPointsFromRanking,
      status: isVerified ? "verified" : "pending",
      feedback: workoutSubmission.feedback || ""
    };
  }

  return {
    ...workout,
    submission: workoutSubmission || null,
    thumbnail: workout?.videoUrl
      ? getVideoThumbnailURL(workout.videoUrl)
      : null,
  };
};

export const createWorkoutSubmission = async (
  workoutId,
  userId,
  submissionData
) => {
  let workoutData = await getWorkoutByIdFromDB(workoutId);
  const participation = await getActiveUserParticipationFromDB(
    submissionData.seasonId,
    userId
  );

  if (participation && participation.team) {
    submissionData.team = participation.team;
  }

  let workoutSubmissionPayload = {
    season: submissionData.seasonId,
    workout: workoutId,
    submittedBy: userId,
    ...(participation?.team ? { team: participation.team } : { user: userId }),
  };

  const alreadySubmittedWorkout = await getWorkoutSubmissionFromDB(
    workoutSubmissionPayload
  );

  if (alreadySubmittedWorkout) {
    throw {
      status: status.CONFLICT,
      message: responseMessages.fail.WORKOUT_ALREADY_SUBMITTED,
    };
  }

  workoutSubmissionPayload = {
    ...workoutSubmissionPayload,

    userScore: submissionData.userScore,
    finalScore: submissionData.userScore,
  };
  if (workoutData.type === "EMOM") {
    workoutSubmissionPayload.isCompleted = true;
  }
  if (workoutData.type === "AMRAP") {
    workoutSubmissionPayload.isCompleted = true;
  }
  if (workoutData.type === "For Time") {
    workoutSubmissionPayload.isCompleted = submissionData.isCompleted;
  }
  if (workoutData.type === "Weight") {
    workoutSubmissionPayload.isCompleted = true;
  }
  // Assuming you have a function to create a workout submission
  const submission = await createWorkoutSubmissionInDB(
    workoutSubmissionPayload
  );

  const now = new Date();
  const workout = await getWorkoutByIdFromDB(workoutId);
  const startDate = new Date(workout.startDate);
  const oneWeekLater = new Date(startDate);
  oneWeekLater.setDate(startDate.getDate() + 7);

  if (now >= startDate && now <= oneWeekLater) {
    await saveActivityLog(userId, "FIRST_WEEK");
  } else {
    await saveActivityLog(userId, "COMPLETED_WOD");
  }

  return submission;
};

export const updateWorkoutSubmission = async (
  workoutSubmissionId,
  submissionData
) => {
  let workoutSubmission = await getWorkoutSubmissionById(workoutSubmissionId);

  if (!workoutSubmission) {
    throw {
      status: status.NOT_FOUND,
      message: responseMessages.fail.WORKOUT_SUBMISSION_NOT_FOUND,
    };
  }

  let postPromise = null;
  let updatePromise = null;

  if (submissionData.userScore) {
    submissionData.finalScore = submissionData.userScore;
  }

  let workoutData = await getWorkoutByIdFromDB(workoutSubmission.workout);
  if (workoutData.type === "EMOM") {
    submissionData.isCompleted = true;
  }
  if (workoutData.type === "AMRAP") {
    submissionData.isCompleted = true;
  }
  if (workoutData.type === "For Time") {
    submissionData.isCompleted = submissionData.isCompleted;
  }

  const videoUrls = Object.values(submissionData.videos || {});
  videoUrls.forEach((videoUrl) => {
    if (videoUrl) {
      generateThumbnailJob(videoUrl);
    }
  });

  // Check for video update
  if (submissionData.videos) {
    // Merge videos (partial update)
    submissionData.videos = {
      ...workoutSubmission.videos?.toObject?.(),
      ...submissionData.videos,
    };

    // Prepare post creation payload
    const postData = {
      submission: workoutSubmission._id,
      owner: workoutSubmission.user || workoutSubmission.team,
      ownerModel: workoutSubmission.user ? "User" : "Team",
    };

    // Fire both post creation & update in parallel
    postPromise = createNewPost(postData);
    updatePromise = workoutSubmission.updateOne(submissionData);
  } else {
    // No video, only update
    updatePromise = workoutSubmission.updateOne(submissionData);
  }

  // Await promises in parallel (if both exist)
  const [postResult, updateResult] = await Promise.all([
    postPromise,
    updatePromise,
  ]);

  if (!updateResult) {
    throw {
      status: status.INTERNAL_SERVER_ERROR,
      message: responseMessages.fail.WORKOUT_SUBMISSION_UPDATE_FAILED,
    };
  }

  // Return the updated submission
  const updatedSubmission = await getWorkoutSubmissionById(workoutSubmissionId);
  return updatedSubmission;
};


export const getActiveWorkoutSubmissionCounts = async (seasonId) => {
  // 1. Get all active workouts for the season
  const workouts = await getActiveWorkoutsFromDB(seasonId);
  if (!workouts || workouts.length === 0) {
    return { message: "No active workouts found." };
  }

  // 2. Prepare categories
  const categories = PARTICIPATION_CATEGORIES;

  // 3. Get all participations for this season
  const participations = await Participation.find({ season: seasonId }).lean();

  // 4. Get all teams for this season
  const teams = await Team.find({ season: seasonId }).lean();

  // 5. Prepare results for each workout
  const workoutStats = [];

  for (const workout of workouts) {
    // Get all workout submissions for this workout
    const workoutSubmissions = await WorkoutSubmission.find({
      workout: workout._id,
      season: seasonId
    }).lean();

    const stats = { completed: [], inComplete: [] };

    for (const category of categories) {
      // Get users in this category (individuals)
      const userParticipations = participations.filter(
        p => p.category === category && !p.team
      );
      const userIds = userParticipations.map(p => String(p.user));

      // Get teams in this category
      const teamsInCategory = teams.filter(t => t.category === category);
      const teamIds = teamsInCategory.map(t => String(t._id));

      // Total participants in this category
      const totalParticipants = userIds.length + teamIds.length;

      // Count submissions for users in this category
      const userSubmissions = workoutSubmissions.filter(
        ws => ws.user && userIds.includes(String(ws.user))
      );

      // Count submissions for teams in this category
      const teamSubmissions = workoutSubmissions.filter(
        ws => ws.team && teamIds.includes(String(ws.team))
      );

      // Total submissions in this category
      const totalSubmissions = userSubmissions.length + teamSubmissions.length;

      stats.completed.push({
        category,
        totalParticipants,
        totalSubmissions,
        submissionRatio: `${totalSubmissions}/${totalParticipants}`
      });
      stats.inComplete.push({
        category,
        totalParticipants,
        totalSubmissions: totalParticipants - totalSubmissions,
        submissionRatio: `${totalParticipants - totalSubmissions}/${totalParticipants}`
      });
    }

    workoutStats.push({
      workout: {
        _id: workout._id,
        title: workout.title,
        isActive: workout.isActive,
        startDate: workout.startDate,
        endDate: workout.endDate,
        description: workout.description
      },
      stats
    });
  }

  return workoutStats;
};

export const getWorkoutUnSubmittedUsers = async (workoutId) => {
  let workout = await getWorkoutByIdFromDB(workoutId);
  let workoutSubmissions = await WorkoutSubmission.find({ workout: workoutId }).lean();
  let teamSubmissions = workoutSubmissions.filter(submission => submission.team);
  let userSubmissions = workoutSubmissions.filter(submission => submission.user);
  if (!workout) {
    throw {
      status: status.NOT_FOUND,
      message: responseMessages.fail.WORKOUT_NOT_FOUND,
    };
  }
  let nonParticipantsIds = [];
  let nonParticipantsEmails = [];
  let userParticipations = await Participation.find({ season: workout.season._id }).populate('user').populate('team').lean();
  for (let participation of userParticipations) {
    if (participation.team) {
      // check which team has not submitted
      let teamSubmission = teamSubmissions.find(submission => submission.team == participation.team._id.toString());
      if (!teamSubmission) {
        if (participation.team.captain && participation.team.captain.email) {
          for (let participant of participation.team.participants) {
            if (participant.email && participant.status === "joined" && participant.payment) {
              nonParticipantsIds.push(participant.user.toString());
              nonParticipantsEmails.push(participant.email);
            }
          }
        }
      }
    }
    else if (participation.user && !participation.team) {
      // check which user has not submitted
      let userSubmission = userSubmissions.find(submission => submission.user == participation.user._id.toString());
      if (!userSubmission) {
        nonParticipantsEmails.push(participation.user.email);
        nonParticipantsIds.push(participation.user._id.toString());
      }
    }
  }
  return { nonParticipantsIds, nonParticipantsEmails };
}


export const getWorkOutDetail = async (seasonId, userId, teamId) => {
  const workouts = await getAllWorkoutsFromDB(seasonId, true); // Assuming you have a function to get all workouts
  for (let workout of workouts) {
    let workoutSubmissionPayload = {
      season: seasonId,
      workout: workout.id
    };
    if (userId) {
      workoutSubmissionPayload.user = userId;
    }
    if (teamId) {
      workoutSubmissionPayload.team = teamId;
    }
    let workoutSubmission = await getWorkoutSubmissionFromDB(
      workoutSubmissionPayload
    ).populate(
      "user",
      "firstName lastName email profilePicture city country"
    ).lean();
    workout.submission = workoutSubmission;
  }
  return workouts.map((workout) => {
    const jsonWorkout = { user: {} };

    jsonWorkout.workoutTitle = workout.title || null;
    if (workout.submission) {
      if (workout.submission.team) {
        jsonWorkout.completeStatus = "Completed";
        delete jsonWorkout.user;
        return jsonWorkout;
      }
      jsonWorkout.completeStatus = "Completed";
      jsonWorkout.createdAt = workout.submission.createdAt;
      jsonWorkout.submittedScore = workout.submission.userScore || null;
      jsonWorkout.judgeScore = workout.submission.judgeScore || null;
      jsonWorkout.feedback = workout.submission.feedback || "";
      jsonWorkout.videos = workout.submission.videos || {};
      jsonWorkout.submissionId = workout.submission._id || null;
      jsonWorkout.user["name"] = workout?.submission?.user.firstName + " " + workout?.submission?.user.lastName || null;
      jsonWorkout.user["email"] = workout?.submission?.user.email || null;
      jsonWorkout.user["city"] = workout?.submission?.user.city || null;
      jsonWorkout.user["country"] = workout?.submission?.user.country || null;
      if (workout?.submission?.user?.profilePicture) {
        jsonWorkout.user["profilePicture"] = workout?.submission?.user?.profilePicture || null;
      } else {
        jsonWorkout.user["profilePicture"] = null;
      }
    } else {
      if (teamId) {
        delete jsonWorkout.user;
      }
      jsonWorkout.completeStatus = "Not Completed";
    }
    return jsonWorkout;
  })
}

export const createWorkoutSubmissionByAdmin = async (userId, workoutId, seasonId, userScore, isCompleted, videos) => {
  let submission = await createWorkoutSubmission(workoutId, userId, { userScore, seasonId, isCompleted, videos });
  submission = await updateWorkoutSubmission(submission._id, { isCompleted: isCompleted, videos: videos });
  return submission;
}