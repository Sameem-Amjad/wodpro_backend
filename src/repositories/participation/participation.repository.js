import mongoose from "mongoose";
import Participation from "../../models/participation.model.js";

export const getActiveUserParticipationFromDB = async (season, user) => {
  const participation = await Participation.findOne({
    season,
    user,
    deleted: false,
  });

  return participation;
};

export const getActiveUserParticipationFromDBWithPaymentDone = async (
  season,
  user
) => {
  const participation = await Participation.findOne({
    season,
    user,
    paymentStatus: "completed",
    deleted: false,
  });

  return participation;
};

export const createNewParticipationInDB = async (data) => {
  let session = data.session || null;
  if (session) {
    delete data.session;
    const participation = new Participation(data);
    await participation.save({ session });
    return participation;
  }

  const participation = await Participation.create(data);
  return participation;
};

export const deleteParticipationInDB = async (id) => {
  const participation = await Participation.findByIdAndUpdate(
    id,
    { deleted: true },
    { new: true }
  );

  return participation;
};

export const getTotalParticipatedUsersCount = async (season) => {
  const count = await Participation.countDocuments({
    season,
    deleted: false,
  });

  return count;
};

export const getParticipatedUsersCountByCategory = async (
  season,
  categories
) => {
  const pipeline = [
    {
      $match: {
        season: new mongoose.Types.ObjectId(season),
        type: "Individual",
        category: { $in: categories },
        deleted: false,
        payment: { $exists: true, $ne: null }, // Ensure payment exists
      },
    },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ];

  const results = await Participation.aggregate(pipeline);

  // Convert to object with category as key
  const countByCategory = categories.reduce((acc, cat) => {
    const result = results.find((r) => r._id === cat);
    acc[cat] = result ? result.count : 0;
    return acc;
  }, {});

  return countByCategory;
};





export const updateUserCategory = async ({ id, category }) => {

  const updatedParticipation = await Participation.findOneAndUpdate(
    { user: id },
    { category: category },
    { new: true }
  );

  if (!updatedParticipation) {
    const error = new Error("Participation record not found for this user.");
    error.status = 404;
    throw error;
  }

  return updatedParticipation;
};

export const getParticipantsByCategoryAndSeason = async (season, category) => {
  const participants = await Participation.find({
    season,
    type: "Individual",
    category: category,
    deleted: false,
    payment: { $exists: true, $ne: null }, // Ensure payment exists
  });
  return participants;
}



export const getAllParticipations = async (filter = {}) => {
  const { season, searchName = "", page = 1, limit = 10 } = filter;
  const match = {};
  if (season) match.season = new mongoose.Types.ObjectId(season);

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user"
      }
    },
    { $unwind: "$user" }, // drop if no user found
  ];

  // Only add searchName filter if provided
  if (searchName && searchName.trim() != "") {
    pipeline.push({
      $match: {
        $or: [
          { "user.firstName": { $regex: searchName, $options: "i" } },
          { "user.lastName": { $regex: searchName, $options: "i" } }
        ]
      }
    });
  }

  pipeline.push(
    { $sort: { createdAt: -1 } },
    {
      $facet: {
        data: [
          { $skip: (page - 1) * limit },
          { $limit: limit }
        ],
        totalCount: [{ $count: "count" }]
      }
    },

  );

  const result = await Participation.aggregate(pipeline);
  const allParticipants = (result[0]?.data || []).map(p => ({
    id: p.user._id,
    firstName: p.user.firstName,
    lastName: p.user.lastName,
    email: p.user.email,
    profilePicture: p.user.profilePicture
  }));
  const totalDocs = result[0]?.totalCount[0]?.count || 0;

  return {
    allParticipants,
    total: totalDocs,
    page,
    limit,
    totalPages: Math.ceil(totalDocs / limit),
    hasNextPage: page * limit < totalDocs,
  };
};