import mongoose from "mongoose";
import WorkoutSubmission from "../../models/workoutSubmission.model.js";
import { addVideoThumbnails } from "../../utils/common/thumbnail.util.js";

// getWorkoutSubmissionFromDB.js
export const getWorkoutSubmissionFromDB = (workoutSubmissionPayload) => {
  const { season, workout, user, team } = workoutSubmissionPayload;

  const query = {
    season,
  };

  if (workout) {
    query.workout = workout;
  }

  if (user) {
    query.user = user;
  }

  if (team) {
    query.team = team;
  }
  return WorkoutSubmission.findOne(query); // Return query instance
};

export const getWorkoutSubmissionsFromDB = (workoutSubmissionPayload) => {
  const { season, user, team } = workoutSubmissionPayload;
  const query = {
    season,
  };

  if (user) {
    query.user = user;
  }

  if (team) {
    query.team = team;
  }

  return WorkoutSubmission.find(query);
};

export const getWorkoutSubmissionById = (workoutSubmissionId) => {
  return WorkoutSubmission.findById(workoutSubmissionId);
};

export const createWorkoutSubmissionInDB = async (workoutSubmissionPayload) => {
  const workoutSubmission = new WorkoutSubmission(workoutSubmissionPayload);
  return await workoutSubmission.save();
};

export const getAggregatedWorkoutSubmissionsFromDB = async (
  workoutSubmissionPayload
) => {
  const { season, user, team } = workoutSubmissionPayload;

  const match = {};
  if (season) match.season = new mongoose.Types.ObjectId(season);
  if (team) match.team = new mongoose.Types.ObjectId(team);
  if (user) match.user = new mongoose.Types.ObjectId(user);

  const submissions = await WorkoutSubmission.aggregate([
    { $match: match },

    // Lookup workout details
    {
      $lookup: {
        from: "workouts",
        localField: "workout",
        foreignField: "_id",
        as: "workout",
      },
    },

    // Lookup team (if exists)
    {
      $lookup: {
        from: "teams",
        localField: "team",
        foreignField: "_id",
        as: "team",
      },
    },

    // Lookup participation (if team not present)
    {
      $lookup: {
        from: "participations",
        localField: "user",
        foreignField: "user",
        as: "participation",
      },
    },

    // Unwind the workout array
    { $unwind: "$workout" },

    // Extract first element of team/participation arrays
    {
      $addFields: {
        team: { $arrayElemAt: ["$team", 0] },
        participation: { $arrayElemAt: ["$participation", 0] },
      },
    },

    // Determine category based on existence of team
    {
      $addFields: {
        category: {
          $cond: [
            { $ifNull: ["$team", false] },
            "$team.category",
            "$participation.category",
          ],
        },
      },
    },

    // Group by workoutId + category (inner group)
    {
      $group: {
        _id: {
          workoutId: "$workout._id",
          category: "$category",
        },
        submissions: {
          $push: {
            _id: "$_id",
            workout: "$workout._id",
            category: "$category",
            user: "$user",
            team: "$team._id",
            season: "$season",
            type: "$workout.type",
            isCompleted: "$isCompleted",
            finalScore: "$finalScore",
          },
        },
        workout: { $first: "$workout" },
        category: { $first: "$category" },
      },
    },

    // Group by workoutId (outer group)
    {
      $group: {
        _id: "$_id.workoutId",
        workout: { $first: "$workout" },
        categories: {
          $push: {
            category: "$category",
            submissions: "$submissions",
          },
        },
      },
    },

    // Final projection
    {
      $project: {
        workout: {
          _id: 1,
          number: 1,
          phase: 1,
          type: 1,
          scoringMultiplier: 1,
        },
        categories: 1,
      },
    },
  ]);

  return submissions;
};

export const getMyVideosFromDB = async (
  matchStage,
  rankingMatch,
  participation
) => {
  const pipeline = [
    { $match: matchStage },

    // Join workout
    {
      $lookup: {
        from: "workouts",
        localField: "workout",
        foreignField: "_id",
        as: "workout",
      },
    },
    { $unwind: "$workout" },

    // Join ranking
    {
      $lookup: {
        from: "rankings",
        let: { workoutId: "$workout._id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$season", rankingMatch.season] },
                  participation.type === "Individual"
                    ? { $eq: ["$user", rankingMatch.user] }
                    : { $eq: ["$team", rankingMatch.team] },
                ],
              },
            },
          },
          { $unwind: "$phases" },
          { $unwind: "$phases.workouts" },
          {
            $match: {
              $expr: {
                $eq: ["$phases.workouts.workout", "$$workoutId"],
              },
            },
          },
          {
            $project: {
              _id: 0,
              points: "$phases.workouts.points",
            },
          },
        ],
        as: "rankingInfo",
      },
    },
    {
      $addFields: {
        rankingPoints: {
          $ifNull: [{ $arrayElemAt: ["$rankingInfo.points", 0] }, 0],
        },
      },
    },

    {
      $project: {
        _id: 0,
        title: "$workout.title",
        number: "$workout.number",
        phase: "$workout.phase",
        type: "$workout.type",
        season: "$workout.season",
        videos: 1,
        status: {
          $cond: [{ $ifNull: ["$judgeId", false] }, "verified", "pending"],
        },
        actualScore: "$userScore",
        correctedScore: "$judgeScore",
        feedback: 1,
        startDate: "$workout.startDate",
        endDate: "$workout.endDate",
        isCompleted: "$isCompleted",
        rankingPoints: 1,
      },
    },
  ];

  const rawResults = await WorkoutSubmission.aggregate(pipeline);
  const resultsWithThumbnails = rawResults.map(addVideoThumbnails);

  return resultsWithThumbnails;
};


export const getWorkoutsVideosThroughFilters = async ({
  workoutTitle = "",
  category = "",
  phase = "",
  type = "",
  workOutSubmissionStatus = "",
  searchName = "",
  page = 1,
  limit = 10,
}) => {
  const pipeline = [];

  // Stage 1: Lookup workout details. Many filters depend on this.
  pipeline.push(
    {
      $lookup: {
        from: "workouts",
        localField: "workout",
        foreignField: "_id",
        as: "workout",
      },
    },
    // Unwind the workout array to a single object
    {
      $unwind: "$workout",
    }
  );

  // Stage 2: Apply early filters related to the workout itself
  const workoutMatch = {};
  if (searchName) workoutMatch["workout.title"] = { $regex: searchName, $options: "i" };
  if (phase) workoutMatch["workout.phase"] = phase;
  if (type) workoutMatch["workout.type"] = type;
  if (workoutTitle) workoutMatch["workout.title"] = workoutTitle;

  if (Object.keys(workoutMatch).length > 0) {
    pipeline.push({ $match: workoutMatch });
  }

  // Stage 3: Add the calculated 'status' field for the submission
  pipeline.push({
    $addFields: {
      status: {
        $cond: {
          if: { $ifNull: ["$judgeScore", false] }, // a non-null judgeScore means it's reviewed
          then: "Reviewed",
          else: "Pending",
        },
      },
    },
  });

  // Stage 4: Filter by the submission status if provided
  if (workOutSubmissionStatus) {
    pipeline.push({ $match: { status: workOutSubmissionStatus } });
  }

  // Stage 5: Lookup related user, team, and participation data
  pipeline.push(
    // Join with User
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    // Join with Team
    {
      $lookup: {
        from: "teams",
        localField: "team",
        foreignField: "_id",
        as: "team",
      },
    },
    // Use a sub-pipeline lookup to get the correct participation document
    {
      $lookup: {
        from: "participations",
        let: { userId: "$user._id", seasonId: "$season" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$user", { $arrayElemAt: ["$$userId", 0] }] },
                  { $eq: ["$season", "$$seasonId"] },
                ],
              },
            },
          },
          { $limit: 1 },
        ],
        as: "participation",
      },
    },
    // Unwind all results, preserving documents even if the lookup found nothing
    { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$team", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$participation", preserveNullAndEmptyArrays: true } },
    // Look up the captain details based on the team's captain ID
    {
      $lookup: {
        from: "users",
        localField: "team.captain",
        foreignField: "_id",
        as: "captainDetails"
      }
    },
    // Unwind the captain details
    {
      $unwind: { path: "$captainDetails", preserveNullAndEmptyArrays: true }
    },

    {
      $lookup: {
        from: "users",
        localField: "submittedBy",
        foreignField: "_id",
        as: "submitterDetails"
      }
    },
    {
      $unwind: { path: "$submitterDetails", preserveNullAndEmptyArrays: true }
    },
  );

  // Stage 6: Filter by category (which could be from a team or a user's participation)
  if (category) {
    pipeline.push({
      $match: {
        $or: [
          { "team.category": category },
          { "participation.category": category },
        ],
      },
    });
  }

  // Stage 7: Use $facet to get both total count and paginated data in one query
  const skip = (page - 1) * limit;
  pipeline.push({
    $facet: {
      // First pipeline: Calculate total count for pagination metadata
      metadata: [{ $count: "total" }],
      // Second pipeline: Get the actual paginated data
      data: [
        { $skip: skip },
        { $limit: limit },
        {
          // Reshape the final output to match requirements
          $project: {
            _id: 0,
            id: "$_id",

            // Submitter Info (will be null if not applicable)
            user: {
              name: {
                $concat: [
                  { $ifNull: ["$user.firstName", "$submitterDetails.firstName"] },
                  " ", // just a space, simpler than conditional
                  { $ifNull: ["$user.lastName", "$submitterDetails.lastName"] }
                ]
              },
              email: { $ifNull: ["$user.email", "$submitterDetails.email"] },
              profilePicture: { $ifNull: ["$user.profilePicture", "$submitterDetails.profilePicture"] },
              category: { $ifNull: ["$participation.category", "$team.category"] },
              city: { $ifNull: ["$user.city", "$submitterDetails.city"] },
              country: { $ifNull: ["$user.country", "$submitterDetails.country"] },
              boxName: { $ifNull: ["$user.boxName", "$submitterDetails.boxName"] }
            }
            ,
            team: {
              name: "$team.name",
              bannerPicture: "$team.banner",
              email: "$captainDetails.email",
              category: "$team.category",
              captainCity: "$captainDetails.city",
              captainCountry: "$captainDetails.country",
              profilePicture: "$captainDetails.profilePicture",
              boxName: "$captainDetails.boxName"
            },
            // Status Info
            status: "$status",
            // Workout Info
            workoutTitle: "$workout.title",
            // Workout Submission Info
            submittedScore: "$userScore",
            submissionTime: "$createdAt",
            videoUrls: "$videos",
            isCompleted: "$isCompleted",
            judgeFeedback: "$feedback",
            judgeScore: "$judgeScore",
            // result: {
            //   $cond: {
            //     if: { $ne: ["$team.name", null] }, // Check if the team field exists
            //     then: {

            //       name: "$team.name",
            //       profilePicture: "$team.banner",
            //       email: "$captainDetails.email",
            //       category: "$team.category",
            //       type: "team" // Add a type field
            //     },
            //     else: {

            //       name: {
            //         $concat: [
            //           { $ifNull: ["$user.firstName", ""] },
            //           " ",
            //           { $ifNull: ["$user.lastName", ""] }
            //         ]
            //       },
            //       email: "$user.email",
            //       profilePicture: "$user.profilePicture",
            //       category: "$participation.category",
            //       type: "user" // Add a type field for client-side distinction
            //     }
            //   }
            // }
          },
        },
      ],
    },
  });

  // Execute the aggregation pipeline
  const result = await WorkoutSubmission.aggregate(pipeline);

  const data = result[0]?.data || [];
  const total = result[0]?.metadata[0]?.total || 0;

  return {
    results: data,

    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };

};

export const feedbackToWorkoutSubmission = async ({
  workOutSubmissionId,
  feedBack,
  finalScore,
  judgeId,
  isCompleted
}) => {
  const submission = await WorkoutSubmission.findOneAndUpdate({ _id: workOutSubmissionId }, {
    feedback: feedBack,
    judgeScore: finalScore,
    finalScore: finalScore,
    judgedAt: new Date(),
    judgeId: judgeId,
    isCompleted: isCompleted
  }, { new: true });
  return submission;
}

export const getAllSubmissionsForWorkout = async (workoutId) => {
  const submissions = await WorkoutSubmission.find({ workout: workoutId }).populate("user").populate("team");
  return submissions;
}