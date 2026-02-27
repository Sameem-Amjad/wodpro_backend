
import { SERVICE_FEE } from "../../constants/common.js";
import ChallengeResult from "../../models/challengeResults.model.js";
import { getChallengeByIdFromDB } from "./challenges.repository.js";

export const saveChallengeResultsInDB = async (data) => {
  const challengeResult = new ChallengeResult(data);
  return await challengeResult.save();
};

export const getChallengeResultByIdsFromDB = async (challengeId, userId) => {
  const result = await ChallengeResult.findOne({
    challengeId,
    userId,
  });

  return result;
};

export const getAllChallengeResultsFromDB = async (challengeId) => {
  const results = await ChallengeResult.find({ challengeId });

  return results;
};

export const updateChallengeResultInDB = async (resultId, body) => {
  let result = await ChallengeResult.findById(resultId);
  const videos = body.videoUrls;

  if (videos) {
    if (videos.workout) {
      result.videoUrls.workout = videos.workout;
    }
    if (videos.instrument) {
      result.videoUrls.instrument = videos.instrument;
    }
  }

  result = await result.save();
  return result;
};

export const checkStatus = async (challengeId) => {
  const challengeSubmissions = await getAllChallengeResultsFromDB(challengeId);
  let status = "Pending Review";
  const allHaveJudgeScore = challengeSubmissions.every(
    (submission) => submission.judgeScore !== undefined && submission.judgeScore !== null
  );
  if (status === "Pending Review") {
    const someHaveJudgeScore = challengeSubmissions.some(
      (submission) => submission.judgeScore !== undefined && submission.judgeScore !== null
    );
    if (someHaveJudgeScore) {
      status = "Ongoing";
    }
  }
  if (allHaveJudgeScore) {
    status = "Completed";
  }
  return status;
};

export const getChallengesVideosThroughFilters = async ({
  challengeTitle = "",
  challengeCategory = "",
  challengeSubmissionStatus = "",
  searchName = "",
  page = 1,
  limit = 10,
}) => {
  const skip = (page - 1) * limit;

  // Build match conditions for aggregation
  const matchStages = [];

  // Join Challenge
  matchStages.push({
    $lookup: {
      from: "challenges",
      localField: "challengeId",
      foreignField: "_id",
      as: "challenge",
    },
  }, {
    $unwind: "$challenge"
  });

  // Join Challenge Category
  matchStages.push({
    $lookup: {
      from: "challengecategories",
      localField: "challenge.category",
      foreignField: "_id",
      as: "category",
    },
  }, {
    $unwind: "$category"
  });

  // Join User
  matchStages.push({
    $lookup: {
      from: "users",
      localField: "userId",
      foreignField: "_id",
      as: "user",
    },
  }, {
    $unwind: "$user"
  });

  // Filters
  const filter = [];

  // Filter by challengeTitle or searchName (on challenge.title)
  if (challengeTitle) {
    filter.push({ "challenge.title": { $regex: challengeTitle, $options: "i" } });
  }
  if (searchName) {
    filter.push({ "challenge.title": { $regex: searchName, $options: "i" } });
  }
  // Filter by challengeCategory (on category.name)
  if (challengeCategory) {
    filter.push({ "category.name": { $regex: challengeCategory, $options: "i" } });
  }
  // Filter by submission status
  if (challengeSubmissionStatus) {
    if (challengeSubmissionStatus.toLowerCase() === "reviewed") {
      filter.push({ judgeScore: { $ne: null } });
    } else if (challengeSubmissionStatus.toLowerCase() === "pending") {
      filter.push({ judgeScore: null });
    }
  }

  if (filter.length) {
    matchStages.push({ $match: { $and: filter } });
  }

  // Project required fields
  matchStages.push({
    $project: {
      _id: 1,
      createdAt: 1,
      "user.name": { $concat: ["$user.firstName", " ", "$user.lastName"] },
      "user.email": "$user.email",
      "user.profilePicture": "$user.profilePicture",
      "user.city": "$user.city",
      "user.country": "$user.country",
      challengeName: "$challenge.title",
      status: {
        $cond: [{ $ifNull: ["$judgeScore", false] }, "Reviewed", "Pending"]
      },
      category: "$category.name",
      submissionTime: "$submittedAt",
      videos: "$videoUrls",
      submittedScore: "$userScore",
      judgeScore: "$judgeScore",
      judgeFeedback: "$judgeFeedback",
    }
  });

  // Sort by createdAt descending (optional)
  matchStages.push({ $sort: { createdAt: -1 } });

  // Facet for pagination and total count
  matchStages.push({
    $facet: {
      data: [
        { $skip: skip },
        { $limit: limit }
      ],
      totalCount: [
        { $count: "count" }
      ]
    }
  });

  // Run aggregation
  const aggResult = await ChallengeResult.aggregate(matchStages);

  const data = aggResult[0]?.data || [];
  const total = aggResult[0]?.totalCount[0]?.count || 0;

  return {
    results: data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  };
};

export const feedbackToChallengeSubmission = async ({ challengeSubmissionId, feedBack, finalScore, judgeId }) => {
  const submission = await ChallengeResult.findOneAndUpdate({ _id: challengeSubmissionId }, {
    judgeFeedback: feedBack,
    judgeScore: finalScore,
    finalScore: finalScore,
    judgedAt: new Date(),
    judgeId: judgeId
  }, { new: true });
}


export const isChallengeSubmissionsJudged = async (challengeId) => {
  const submissions = await ChallengeResult.find({ challengeId });
  return submissions.every(submission => submission.judgeScore !== null);
}

export const challengeSubmissionWinners = async ({ challengeId }) => {
  const challenge = await getChallengeByIdFromDB(challengeId);
  if (!challenge) {
    throw new Error("Challenge not found");
  }
  if (challenge.createdByModel === "User") {

    const submissions = await ChallengeResult.findOne({ challengeId, rank: 1 }).sort({ finalScore: -1 }).limit(1).populate('userId', 'firstName lastName email').populate('challengeId', 'title').lean();
    let prizePool = challenge.betAmount * (await ChallengeResult.countDocuments({ challengeId }));
    if (submissions) {
      submissions.prize = prizePool - (prizePool * SERVICE_FEE);
    }
    return submissions;
  }
  else {
    const submissions = await ChallengeResult.find({ challengeId }).sort({ finalScore: -1 }).limit(3).populate('userId', 'firstName lastName email').populate('challengeId', 'title').lean();
    let prizePool = challenge.betAmount * (await ChallengeResult.countDocuments({ challengeId }));
    for (let i = 0; i < submissions.length; i++) {
      submissions[i].prize = prizePool - (prizePool * (submissions[i].rank === 1 ? 0.5 : submissions[i].rank === 2 ? 0.35 : 0.75));
    }
    return submissions;
  }
}