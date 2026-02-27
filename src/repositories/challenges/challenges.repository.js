import mongoose from "mongoose";
import Challenge from "../../models/challenge.model.js";
import ChallengeCategories from "../../models/challengeCategories.model.js";
import { challengeSubmissionWinners } from "./challengeResult.repository.js";

export const getAllChallengesCategoriesFromDB = async () => {
  const challenges = await ChallengeCategories.find();

  return challenges;
};

export const addNewChallengeCategoryToDB = async ({ name, unit }) => {
  const newCategory = new ChallengeCategories({
    name,
    unit,
  });

  const savedCategory = await newCategory.save();

  return savedCategory;
};

export const createChallengeInDB = async (data) => {
  const saved = await new Challenge(data).save();

  await saved.populate([
    {
      path: "participants.user",
      select: "firstName lastName email profilePicture",
    },
    { path: "category", select: "name unit" },
    { path: "createdBy", select: "firstName lastName email profilePicture" },
  ]);

  return saved;
};

export const getChallengeByIdFromDB = async (challengeId) => {
  const challenge = await Challenge.findById(challengeId);

  return challenge;
};

export const getMyInvitedChallengesFromDB = async (userId) => {
  const now = new Date();

  const challenges = await Challenge.find({
    $or: [
      {
        createdByModel: "Admin",
        participants: {
          $not: {
            $elemMatch: {
              user: userId,
            },
          },
        },
      },
      {
        createdByModel: "User",
        participants: {
          $elemMatch: {
            user: userId,
            status: "pending",
          },
        },
      },
    ],
    endDate: { $gt: now }, // Challenge available
  })
    .select("-participants") // Exclude participants field
    .populate([
      { path: "category", select: "name unit" },
      { path: "createdBy", select: "firstName lastName email profilePicture" },
    ]);

  return challenges;
};

export const getMyChallengesFromDB = async (userId) => {
  const challenges = await Challenge.find({
    participants: {
      $elemMatch: {
        user: userId,
        status: "accepted",
      },
    },
  }).populate([
    {
      path: "participants.user",
      select: "firstName lastName email profilePicture",
    },
    { path: "category", select: "name unit" },
    { path: "createdBy", select: "firstName lastName email profilePicture" },
  ]);

  return challenges;
};

export const getChallengeCategoriesFromDB = async () => {
  const categories = await ChallengeCategories.find().select("_id name unit");
  return categories;
};

export const getChallengesThroughFilters = async ({
  type = "",
  challengeStatus = "",
  searchName = "",
  page,
  limit,
}) => {
  const matchStage = {};

  if (searchName) {
    matchStage.title = { $regex: searchName, $options: "i" };
  }

  // Awaited operations should be handled first
  if (type) {
    const category = await ChallengeCategories.findOne({ name: type }).select("_id");
    if (category) {
      matchStage.category = category._id;
    } else {
      // If the category doesn't exist, no challenges can match. Return empty.
      return {
        challenges: [],
        totalChallenges: 0,
        totalPages: 0,
        hasNextPage: false,
        currentPage: page,
      };
    }
  }

  // Start building the main pipeline
  const pipeline = [{ $match: matchStage }];

  // Lookup challenge results
  pipeline.push({
    $lookup: {
      from: "challengeresults",
      localField: "_id",
      foreignField: "challengeId",
      as: "results",
    },
  });

  // Compute status based on challenge.status and results
  pipeline.push({
    $addFields: {
      computedStatus: {
        $switch: {
          branches: [
            { case: { $eq: ["$status", "Completed"] }, then: "Completed" },
            { case: { $eq: ["$status", "Ongoing"] }, then: "Ongoing" },
            {
              case: {
                $and: [
                  { $eq: ["$status", "Pending Review"] },
                  { $gt: [{ $size: "$results" }, 0] },
                ],
              },
              then: "Pending Review",
            },
          ],
          default: "Pending Review",
        },
      },
    },
  });

  // Filter by challengeStatus if provided
  if (challengeStatus) {
    pipeline.push({ $match: { computedStatus: challengeStatus } });
  }
  // --- END of OPTIMIZATION LOGIC ---

  // Count before pagination
  const countPipeline = [...pipeline, { $count: "count" }];
  const totalChallenges = (await Challenge.aggregate(countPipeline))[0]?.count || 0;

  if (totalChallenges === 0) {
    return {
      challenges: [],
      totalChallenges: 0,
      totalPages: 0,
      hasNextPage: false,
      currentPage: page,
    };
  }

  // Add pagination, final lookups, and projection for the main query
  const dataPipeline = [
    ...pipeline,
    { $skip: (page - 1) * limit },
    { $limit: limit },
    {
      $lookup: {
        from: "challengecategories",
        localField: "category",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },

    // ✅ NEW: Add the $project stage to reshape the output
    {
      $project: {
        _id: 0, // Exclude the original _id
        challengeId: "$_id",
        title: 1, // 1 means include this field
        startDate: 1,
        endDate: 1,
        status: "$computedStatus", // Use the computed status
        fee: "$betAmount", // Rename betAmount to fee
        prizePool: { $multiply: ["$betAmount", { $size: "$results" }] }, // Calculate prizePool
        category: "$category.name", // Extract only the name from the category object
      },
    },
  ];

  const challenges = await Challenge.aggregate(dataPipeline);

  return {
    challenges,
    totalChallenges,
    totalPages: Math.ceil(totalChallenges / limit),
    hasNextPage: page < Math.ceil(totalChallenges / limit),
    currentPage: page,
  };
};


export const getChallengeTitlesFromDB = async () => {
  const challenges = await Challenge.find().select("title -_id");
  const challengeTitles = challenges.map(challenge => challenge.title);
  return challengeTitles;
}

export const updateChallengeFromId = async ({ challengeId, challengeStatus, endDate, adminId }) => {
  let isAlreadyComplete = await Challenge.exists({ _id: challengeId, status: "Completed" });
  if (isAlreadyComplete) {
    const error = new Error("Cannot update a completed challenge.");
    error.status = 400; // Bad Request
    throw error;
  }
  const challenge = await Challenge.findOneAndUpdate({ _id: challengeId },
    {
      $set: {
        ...(challengeStatus && { status: challengeStatus }),
        ...(endDate && { endDate: endDate }),
        updatedBy: adminId,
      },
    },
    { new: true }
  ).populate('createdBy', 'firstName lastName');
  if (challenge.createdByModel === "User") {
    let winners = await challengeSubmissionWinners({ challengeId });
    return { winners, challenge, challengeCreator: challenge.createdBy, createdByIsAdmin: false };
  } else {
    let winners = await challengeSubmissionWinners({ challengeId });
    return { winners, challenge, challengeCreator: challenge.createdBy, createdByIsAdmin: true };
  }
}