import mongoose from "mongoose";
import User from "../../models/user.model.js";
import Payment from "../../models/payment.model.js";
import teamModel from "../../models/team.model.js";
import Progress from "../../models/progress.model.js";
import WorkoutSubmission from "../../models/workoutSubmission.model.js";
import Referral from "../../models/referral.model.js";
import Ranking from "../../models/ranking.model.js";
import Kettlebuck from "../../models/kettlebuck.model.js";
import Participation from "../../models/participation.model.js";

/**
 * @description This function is used to find a user by ID.
 * @param {string} userId - The ID of the user to be found.
 * @param {boolean} withPassword - Whether to include the password in the result.
 * @returns {object} - The user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const findUserById = async (userId, flag = false) => {
  let user = null;
  if (flag) {
    const doc = await User.collection.findOne({
      _id: new mongoose.Types.ObjectId(userId),
    });
    user = doc && new User(doc); // turns it into a Mongoose document
  } else {
    user = User.findById(userId);
  }

  return user;
};

export const getUserByIdFromDB = (userId) => {
  return User.findById(userId); // returns Mongoose query
};

/**
 * @description This function is used to find a user by email.
 * @param {string} email - The email of the user to be found.
 * @param {boolean} withPassword - Whether to include the password in the result.
 * @returns {object} - The user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const findUserByEmail = async (email, flag = false) => {
  let user = null;
  if (flag) {
    user = await User.findOne({
      email,
    });
  } else {
    // Use .findOne without triggering the middleware
    const doc = await User.collection.findOne({ email });
    user = doc && new User(doc); // turns it into a Mongoose document
  }
  return user;
};

/**
 * @description This function is used to create a new user.
 * @param {object} data - The data to be used for creating the user.
 * @returns {object} - The created user object.
 */
export const createUser = (data) => {
  return User.create(data);
};

/**
 * @description This function is used to delete a user by ID.
 * @param {string} userId - The ID of the user to be deleted.
 * @return {object} - The deleted user object.
 * @throws {Error} - Throws an error if the user is not found.
 */
export const deleteUserById = (userId) => {
  return User.findByIdAndUpdate(
    userId,
    { deleted: true, deletedAt: new Date() },
    { new: true, runValidators: true }
  );
};

export const deleteUserByEmail = (email) => {
  return User.findOneAndUpdate(
    { email },
    { deleted: true, deletedAt: new Date() },
    { new: true, runValidators: true }
  );
};

export const getUsersListFromDB = async (type) => {
  let query = { deleted: false };

  if (type === "public") {
    query.isPublic = true;
  } else if (type === "private") {
    query.isPublic = false;
  }

  const users = await User.find(query).select(
    "firstName lastName email profilePicture bannerPicture"
  );

  return users;
};

export const getUsersByIdsFromDB = async (userIds) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    return [];
  }
  return User.find({ _id: { $in: userIds }, deleted: false }).select(
    "firstName lastName email profilePicture bannerPicture"
  );
};

export const saveReferralCode = async (userId, referralCode) => {
  return User.findByIdAndUpdate(
    userId,
    { referralCode },
    { new: true, runValidators: true }
  );
};

const getWeekNumber = (d) => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

export const userCounts = async () => {
  // Helper functions
  const getDateNDaysAgo = (n) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d;
  };

  // ================= DAILY (last 7 days) =================
  const rawDaily = await User.aggregate([
    {
      $match: { createdAt: { $gte: getDateNDaysAgo(8) } }, // last 8 days
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        },
        users: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    {
      $project: {
        name: {
          $dateToString: {
            format: "%b %d",
            date: {
              $dateFromParts: {
                year: "$_id.year",
                month: "$_id.month",
                day: "$_id.day",
              },
            },
          },
        },
        users: 1,
        _id: 0,
      },
    },
  ]);

  // fill missing days with 0
  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const d = getDateNDaysAgo(i);
    const name = d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    const found = rawDaily.find((r) => r.name === name);
    daily.push({ name, users: found ? found.users : 0 });
  }

  // ================= WEEKLY (last 4 weeks) =================
  const rawWeekly = await User.aggregate([
    {
      $match: { createdAt: { $gte: getDateNDaysAgo(28) } }, // last 4 weeks
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
          day: { $dayOfMonth: "$createdAt" },
        },
        users: { $sum: 1 },
      },
    },
    {
      $project: {
        date: {
          $dateFromParts: {
            year: "$_id.year",
            month: "$_id.month",
            day: "$_id.day",
          },
        },
        users: 1,
        _id: 0,
      },
    },
  ]);

  // Group into 4 fixed buckets: Week 1, 2, 3, 4
  const weekly = [];
  for (let i = 0; i < 4; i++) {
    const start = getDateNDaysAgo(i * 7);
    const end = getDateNDaysAgo(i * 7 + 6);

    // filter raw data in this range
    const count = rawWeekly
      .filter((r) => r.date >= end && r.date <= start)
      .reduce((sum, r) => sum + r.users, 0);

    weekly.unshift({ name: `Week ${i + 1}`, users: count }); // Week 1 = most recent
  }


  // ================= MONTHLY (last 12 months, padded) =================
  const getDateNMonthsAgo = (n) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setMonth(d.getMonth() - n);
    return d;
  };

  const rawMonthly = await User.aggregate([
    {
      $match: { createdAt: { $gte: getDateNMonthsAgo(11) } },
    },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        users: { $sum: 1 },
      },
    },
  ]);

  const monthly = [];
  for (let i = 11; i >= 0; i--) {
    const d = getDateNMonthsAgo(i);
    const name = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    const found = rawMonthly.find((r) => r._id.month === d.getMonth() + 1 && r._id.year === year);
    monthly.push({ name, users: found ? found.users : 0 });
  }

  // ================= YEARLY (last 5 years, padded) =================
  const rawYearly = await User.aggregate([
    {
      $match: { createdAt: { $gte: new Date(new Date().getFullYear() - 4, 0, 1) } },
    },
    {
      $group: { _id: { year: { $year: "$createdAt" } }, users: { $sum: 1 } },
    },
  ]);

  const yearly = [];
  for (let i = 4; i >= 0; i--) {
    const year = new Date().getFullYear() - i;
    const found = rawYearly.find((r) => r._id.year === year);
    yearly.push({ name: year.toString(), users: found ? found.users : 0 });
  }

  // Total users
  const total = await User.countDocuments();

  return { daily, weekly, monthly, yearly, total };
};

export const hardDeleteUserById = async ({ _id }) => {
  // 1. Check for completed payments
  let userId = _id;
  const hasPaid = await Payment.findOne({
    user: userId,
    status: "completed"
  });

  if (hasPaid) {
    return { success: false, message: "User has completed payments. Cannot delete." };
  }

  // 2. Remove user from Team participants
  await teamModel.updateMany(
    { "participants.user": userId },
    { $pull: { participants: { user: userId } } }
  );

  // 3. Remove Progress
  await Progress.deleteMany({ user: userId });

  // 4. Remove WorkoutSubmissions
  await WorkoutSubmission.deleteMany({ user: userId });

  // // 5. Remove Referrals (as referrer or referred)
  // await Referral.deleteMany({ $or: [{ referrerId: userId }, { referredUserId: userId }] });

  // 6. Remove Rankings
  await Ranking.deleteMany({ user: userId });

  // 7. Remove Payments
  await Payment.deleteMany({ user: userId });

  await Kettlebuck.deleteMany({ user: userId });

  await Participation.deleteMany({ user: userId });

  // 8. Soft delete user
  let data = await User.deleteOne({ _id: userId });

  return data;

}

export const updateUserDivision = async (userId, division) => {
  let user = await User.findById(userId);
  if (user) {
    user.division = division;
    await user.save();
  }
}

export const getUsersByBoxName = async (boxName) => {
  return User.find({ boxName: boxName, deleted: false });
}

export const getUsersByCity = async (city) => {
  return User.find({ city: city, deleted: false });
}

export const getUsersByCountry = async (country) => {
  return User.find({ country: country, deleted: false });
}

export const getUserByEmail = async (email) => {
  return User.findOne({ email: email, deleted: false });
}

export const createUserByAdmin = async (data) => {
  let session = data?.session || null;
  if (session) {
    delete data.session;
    let userData = new User(data);
    await userData.save({ session });
    return userData;
  }
  let userData = new User(data);
  await userData.save();
  return userData;
}
