import mongoose from "mongoose";
import Team from "../../models/team.model.js";
import User from "../../models/user.model.js";
import { responseMessages } from "../../modules/team/responses/team.responses.js";
import status from "http-status";
import { wodpro_categories } from "../../shared/data/wodproCategories.js";
import { Error } from "mongoose";
import { createKettleBucks } from "../kettlebucks/kettlebucks.repository.js";
import { createProgressForUser } from "../progress/progress.repository.js";
import Participation from "../../models/participation.model.js";
import { createUser } from "../user/user.repository.js";
import { findUserByEmail } from "../user/user.repository.js";
import Payment from "../../models/payment.model.js";
import { hashPassword } from "../../utils/common/password.utils.js";
import { createNewGroupChat } from "../../modules/chat/services/chat.services.js";
import Ranking from "../../models/ranking.model.js";
export const createNewTeamInDB = async (data) => {
  const team = new Team(data);
  await team.save();
  return team;
};

export const getTeamInvitationsFromDB = async (email, seasonId) => {
  const teams = await Team.find({
    season: seasonId,
    participants: {
      $elemMatch: {
        email: email.toLowerCase(),
        status: "invited",
      },
    },
  }).exec();

  return teams;
};

export const getTeamByIdFromDB = (teamId) => {
  return Team.findById(teamId);
};

export const getTeamByIdWithPopulatedMembersFromDB = async (teamId) => {
  const team = await Team.findById(teamId).populate({
    path: "participants.user",
    select: "name email referredBy",
  });
  return team;
};

export const getTeamNameListFromDB = async (seasonId) => {
  const teams = await Team.find({ season: seasonId }).select("name").exec();

  return teams.map((team) => team.name?.toLowerCase());
};

export const getFullTeamDetailsFromDB = async (seasonId, userId) => {
  let teamData = await Team.findOne({
    season: seasonId,
    participants: {
      $elemMatch: {
        user: userId,
        status: "joined",
      },
    },
  })
    .populate("participants.user")
    .exec();

  teamData = teamData?.getPublicData();
  if (teamData) {
    teamData.rank = 0;
    teamData.points = 0;
    teamData.isTeamCaptain =
      teamData.participants.find((p) => p.isOwner)?.user?._id == userId;
  } else {
    const error = new Error(responseMessages.fail.NO_TEAM_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  return teamData;
};

export const getParticipatedTeamCountByCategory = async (
  season,
  categories
) => {
  const pipeline = [
    {
      $match: {
        season: new mongoose.Types.ObjectId(season),
        category: { $in: categories },
        deleted: false,
      },
    },
    {
      $addFields: {
        joinedParticipants: {
          $filter: {
            input: "$participants",
            as: "p",
            cond: { $eq: ["$$p.status", "joined"] },
          },
        },
        captainParticipant: {
          $first: {
            $filter: {
              input: "$participants",
              as: "p",
              cond: { $eq: ["$$p.isOwner", true] },
            },
          },
        },
      },
    },
    {
      $addFields: {
        isFullyPaid: {
          $cond: [
            { $eq: ["$isCaptainPayingFullFee", true] },
            {
              $cond: [
                { $ne: ["$captainParticipant.payment", null] },
                true,
                false,
              ],
            },
            {
              $eq: [
                {
                  $size: {
                    $filter: {
                      input: "$joinedParticipants",
                      as: "jp",
                      cond: { $ne: ["$$jp.payment", null] },
                    },
                  },
                },
                { $size: "$joinedParticipants" },
              ],
            },
          ],
        },
      },
    },
    {
      $match: {
        isFullyPaid: true,
      },
    },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ];

  const results = await Team.aggregate(pipeline);

  // Convert to object with category as key
  const countByCategory = categories.reduce((acc, cat) => {
    const result = results.find((r) => r._id === cat);
    acc[cat] = result ? result.count : 0;
    return acc;
  }, {});

  return countByCategory;
};


export const teamCounts = async () => {
  const totalTeams = await Team.countDocuments();
  //team.category == wodpro_category.label and check groupSize if 2 then two person teams count
  const twoPersonTeams = await Team.countDocuments({
    category: { $in: wodpro_categories.filter((cat) => cat.groupSize === 2).map((cat) => cat.label) }
  });
  //four person teams
  const fourPersonTeams = await Team.countDocuments({
    category: { $in: wodpro_categories.filter((cat) => cat.groupSize === 4).map((cat) => cat.label) }
  });

  return {
    totalTeams,
    twoPersonTeams,
    fourPersonTeams
  };
}

export const getTeamsByCategoryAndSeason = async (season, category) => {
  const teams = await Team.find({
    season,
    category: category,
    deleted: false,
  }).populate("participants.user");

  return teams;
}

export const updateTeamDivision = async (teamId, division) => {
  let team = await Team.findById(teamId);
  if (team) {
    team.division = division;
    if (team.participants && team.participants.length > 0) {
      for (const participant of team.participants) {
        if (participant.status === "joined" && participant.user) {
          const user = await User.findById(participant.user);
          if (user) {
            user.division = division;
            await user.save();
          }
        }
      }
    }
    await team.save();
  }
}



export const removeUserFromTeam = async (userid, teamid) => {
  const team = await Team.findById(teamid);

  if (!team) {
    const error = new Error(responseMessages.fail.NO_TEAM_FOUND);
    error.status = status.NOT_FOUND;
    throw error;
  }

  if (team.captain.toString() === userid.toString()) {
    const error = new Error("Captain cannot be deleted from the team.");
    error.status = 400;
    throw error;
  }

  const updateResult = await Team.updateOne(
    { _id: teamid, "participants.user": userid },
    { $set: { "participants.$.status": "removed" } }
  );

  if (updateResult.matchedCount === 0) {
    const error = new Error("User not found in this team's participant list.");
    error.status = 404;
    throw error;
  }

  return updateResult;
};





export const findOrCreateUserWithPostSetup = async (email, options = {}) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return existingUser;
  }

  const staticPassword = 'Wodpro#1';
  const hashedPassword = await hashPassword(staticPassword);

  const newUser = await createUser({
    email,
    password: hashedPassword,
    isProfileComplete: false, // User will need to complete their profile later
  }, options); // Pass session option for transaction
  await Promise.all([
    createProgressForUser(newUser.id, options),
    createKettleBucks(newUser.id, options)
  ]);

  return newUser;
};



export const createTeamFromAdmin = async (teamData) => {

  const DEFAULT_RANKING_PHASES = [
    { phase: "Regular Season", division: null, qualifiedForNextPhase: false, points: 0, previousPhasePoints: 0, workouts: [] },
    { phase: "Playoff", division: null, qualifiedForNextPhase: false, points: 0, previousPhasePoints: 0, workouts: [] },
    { phase: "Grand Final", division: null, qualifiedForNextPhase: false, points: 0, previousPhasePoints: 0, workouts: [] }
  ];

  const {
    name, category, captainEmail, invitedEmails = [], feePaid, seasonId
  } = teamData;

  const existingTeam = await Team.findOne({ name: name });
  if (existingTeam) {
    throw new Error('A team with this name already exists. Please choose a different name.');
  }

  if (invitedEmails.includes(captainEmail)) {
    throw new Error("The captain's email cannot be included in the list of invited members.");
  }
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const captain = await findOrCreateUserWithPostSetup(captainEmail, { session });
    const members = await Promise.all(
      invitedEmails.map(email => findOrCreateUserWithPostSetup(email, { session }))
    );

    const allUsers = [captain, ...members];
    const allUserIds = allUsers.map(u => u.id);

    const existingParticipations = await Participation.find({
      user: { $in: allUserIds },
      season: seasonId,
    }).session(session);

    if (existingParticipations.length > 0) {
      const conflictingUserIds = existingParticipations.map(p => p.user.toString());
      const conflictingUsers = await User.find({ _id: { $in: conflictingUserIds } }).select('email').session(session);
      const conflictingEmails = conflictingUsers.map(user => user.email);
      const errorMessage = `The following users are already participating in this season: ${conflictingEmails.join(', ')}`;
      throw new Error(errorMessage);
    }
    let paymentId = null;
    if (feePaid) {
      const categoryDetails = wodpro_categories.find(c => c.label === category);
      if (!categoryDetails) {
        throw new Error(`Invalid category provided: ${category}`);
      }

      const newPayment = new Payment({
        user: captain.id,
        amount: categoryDetails.price, // Use the full price from the category data
        currency: 'EUR',
        status: 'completed',
        type: 'League Registration',
        paymentIntent: 'paid by admin for team',
      });
      await newPayment.save({ session });
      paymentId = newPayment.id;
    }

    // 3. Prepare the participant list, linking the SAME payment ID to all users
    const participants = allUsers.map(user => ({
      user: user.id,
      email: user.email,
      status: 'joined',
      isOwner: user.id.toString() === captain.id.toString(),
      joinedAt: new Date(),
      payment: paymentId,
      paidAt: feePaid ? new Date() : null,
    }));

    const newTeam = new Team({
      name,
      category,
      captain: captain.id,
      season: seasonId,
      participants,
      banner: "", // Set banner to an empty string
      isCaptainPayingFullFee: true, // Set to true
    });
    await newTeam.save({ session });

    // 4. Create Participation records, linking the SAME payment ID to all users
    const participationPromises = allUsers.map(user => {
      const isCaptain = user.id.toString() === captain.id.toString();
      return new Participation({
        user: user.id,
        season: seasonId,
        team: newTeam.id,
        // category: category,
        type: isCaptain ? 'TeamOwner' : 'TeamMember',
        payment: paymentId,
        isAddedByAdmin: true
      }).save({ session });
    });
    await Promise.all(participationPromises);

    if (feePaid) {
      const newRanking = new Ranking({
        team: newTeam.id,
        season: seasonId,
        phases: DEFAULT_RANKING_PHASES
      });
      await newRanking.save({ session });
    }

    await createNewGroupChat({
      name: newTeam.name, isWodGroup: true, users: allUserIds, teamId: newTeam.id,
    }, captain.id, { session });

    await session.commitTransaction();
    return newTeam;

  } catch (error) {
    await session.abortTransaction();
    console.error("Team creation failed, transaction aborted:", error);
    throw error;
  } finally {
    session.endSession();
  }
};

export const getTeamByParticipation = async (userId) => {
  return Team.findOne({
    participants: {
      $elemMatch: {
        user: userId,
        status: "joined",
      },
    },
  }).exec();
};




