import mongoose from "mongoose";
import Ranking from "../../models/ranking.model.js";
import Participation from "../../models/participation.model.js";
import User from "../../models/user.model.js";
import Team from "../../models/team.model.js";
import Payment from "../../models/payment.model.js";
import { getUsersByBoxName, getUsersByCity, getUsersByCountry, updateUserDivision } from "../user/user.repository.js";
import { getTeamsByCategoryAndSeason, updateTeamDivision } from "../team/team.repository.js";
import { getParticipantsByCategoryAndSeason } from "../participation/participation.repository.js";
import { SEASON_PHASES } from "../../constants/enums.js";

export const getRankingFromDB = async (payload) => {
  const ranking = await Ranking.findOne(payload);
  return ranking;
};

export const createRanking = async (payload) => {
  const newRanking = new Ranking(payload);
  await newRanking.save();
  return newRanking;
};

export const getRankingsFromDB = async (payload) => {
  const { season, user, team, ...others } = payload;

  let query = {};
  if (season) query.season = season;
  if (user) query.user = user;
  if (team) query.team = team;
  if (others) {
    query = { ...query, ...others };
  }

  return Ranking.find(query);
};

export const getPopulatedRankings = async (payload, page, limit) => {
  // payload = Object.entries(payload).reduce((acc, [key, value]) => {
  //   if (value !== undefined && value !== null) {
  //     acc[key] = new mongoose.Types.ObjectId(value);
  //   }
  //   return acc;
  // }, {});

  const rankings = await Ranking.find(payload)
    .populate({
      path: "user",
      select: "firstName lastName email profilePicture country boxName",
    })
    .populate({
      path: "team",
      select: "name banner participants category",
      populate: {
        path: "participants.user",
        select: "country boxName",
      },
    })
    .populate({
      path: "season",
      select: "name startDate endDate",
    })
    .populate({
      path: "phases.workouts.workout",
      select: "title number",
    }).lean()
  // .skip((page - 1) * limit)
  // .limit(limit)


  for (const ranking of rankings) {
    // Flatten: Move country and boxName from team (captain)
    if (ranking.team && ranking.team.participants) {
      const captain = ranking.team.participants.find(
        (p) => p.isOwner && p.user
      );
      if (captain?.user?.country) {
        ranking.country = captain.user.country;
        ranking.boxName = captain.user.boxName || null;
      } else {
        ranking.country = null;
        ranking.boxName = null;
      }

      ranking.category = ranking.team.category || null;
      delete ranking.team.participants;
    }

    // For individual participants, fetch category from Participation
    if (!ranking.team && ranking.user && ranking.season) {
      const participation = await Participation.findOne({
        user: ranking.user._id,
        season: ranking.season._id,
      })
        .select("category")
        .lean();

      if (participation?.category) {
        ranking.user.category = participation.category;
      }

      // Flatten: Move user country, boxName, category
      ranking.country = ranking.user.country || null;
      ranking.boxName = ranking.user.boxName || null;
      ranking.category = ranking.user.category || null;
      // latest phase points as long as it is not zero
    }
    ranking.points = ranking.phases
      .slice()
      .reverse()
      .find((p) => p.points > 0)?.points || 0;
  }
  let totalPages = rankings.length < limit ? 1 : Math.ceil(rankings.length / limit);
  if (page > totalPages) page = totalPages;
  let hasNextPage = page < totalPages;
  // return { rankings, page, totalPages, hasNextPage };
  return rankings;
};

export const getRegularSeasonClassificationData = async (seasonId) => {
  const pipeline = [
    {
      $match: {
        ...(seasonId && { season: new mongoose.Types.ObjectId(seasonId) }),
      },
    },
    // Step 1: Unwind phases
    {
      $unwind: "$phases",
    },
    // Step 2: Match only "Regular Season" phase
    {
      $match: {
        "phases.phase": "Regular Season",
      },
    },
    // Step 3: Lookup team and participation
    {
      $lookup: {
        from: "teams",
        localField: "team",
        foreignField: "_id",
        as: "team",
      },
    },
    {
      $lookup: {
        from: "participations",
        localField: "user",
        foreignField: "user",
        as: "participation",
      },
    },
    {
      $addFields: {
        team: { $arrayElemAt: ["$team", 0] },
        participation: { $arrayElemAt: ["$participation", 0] },
      },
    },
    // Step 4: Determine category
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
    // Step 5: Unwind workouts to calculate total points
    {
      $unwind: {
        path: "$phases.workouts",
        preserveNullAndEmptyArrays: true,
      },
    },

    // Step 6: Group by _id to calculate total points per user
    {
      $group: {
        _id: "$_id",
        user: { $first: "$user" },
        team: { $first: "$team._id" },
        season: { $first: "$season" },
        category: { $first: "$category" },
        totalPoints: {
          $sum: { $ifNull: ["$phases.workouts.points", 0] },
        },
      },
    },
    // Step 6.5: Sort users by totalPoints DESC
    {
      $sort: {
        category: 1, // Ensures stable grouping later
        totalPoints: -1, // Highest points first
        user: 1, // Optional tie-breaker
      },
    },
    // Step 7: Group by category
    {
      $group: {
        _id: { category: "$category" },
        users: {
          $push: {
            _id: "$_id",
            user: "$user",
            team: "$team",
            season: "$season",
            points: "$totalPoints",
          },
        },
      },
    },
  ];

  return Ranking.aggregate(pipeline);
};

export const getTopRankingParticipantsByIds = async (
  ids,
  phase,
  seasonId,
  page = 1,
  limit = 10
) => {
  const validIds = ids
    .filter(id => mongoose.Types.ObjectId.isValid(id))
    .map(id => new mongoose.Types.ObjectId(id));

  const skip = (page - 1) * limit;

  // Base pipeline (without pagination)
  // const basePipeline = [
  //   {
  //     $match: {
  //       season: new mongoose.Types.ObjectId(seasonId),
  //       $or: [{ user: { $in: validIds } }, { team: { $in: validIds } }]
  //     }
  //   },
  //   {
  //     $addFields: {
  //       phaseData: {
  //         $arrayElemAt: [
  //           {
  //             $filter: {
  //               input: "$phases",
  //               as: "ph",
  //               cond: { $eq: ["$$ph.phase", phase] }
  //             }
  //           },
  //           0
  //         ]
  //       }
  //     }
  //   },
  //   {
  //     $lookup: {
  //       from: "users",
  //       localField: "user",
  //       foreignField: "_id",
  //       as: "userData"
  //     }
  //   },
  //   { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
  //   {
  //     $lookup: {
  //       from: "teams",
  //       localField: "team",
  //       foreignField: "_id",
  //       as: "teamData"
  //     }
  //   },
  //   { $unwind: { path: "$teamData", preserveNullAndEmptyArrays: true } },
  //   {
  //     $project: {
  //       season: 1,
  //       points: "$phaseData.points",
  //       user: "$user",
  //       divisionInRanking: "$phaseData.division",
  //       userName: {
  //         $cond: [
  //           { $ifNull: ["$userData", false] },
  //           { $concat: ["$userData.firstName", " ", "$userData.lastName"] },
  //           null
  //         ]
  //       },
  //       userEmail: "$userData.email",
  //       userProfilePicture: "$userData.profilePicture",
  //       team: "$team",
  //       teamName: "$teamData.name",
  //       teamBanner: "$teamData.banner",
  //       teamFirstParticipantEmail: {
  //         $arrayElemAt: ["$teamData.participants.email", 0]
  //       }
  //     }
  //   },
  //   { $sort: { points: -1 } }
  // ];

  const basePipeline = [
    {
      $match: {
        season: new mongoose.Types.ObjectId(seasonId),
        $or: [{ user: { $in: validIds } }, { team: { $in: validIds } }]
      }
    },
    // Extract current phase data
    {
      $addFields: {
        phaseData: {
          $arrayElemAt: [
            {
              $filter: {
                input: "$phases",
                as: "ph",
                cond: { $eq: ["$$ph.phase", phase] }
              }
            },
            0
          ]
        },
        // Extract previous phase data (for qualification check)
        prevPhaseData: {
          $arrayElemAt: [
            {
              $filter: {
                input: "$phases",
                as: "ph",
                cond: {
                  $eq: [
                    "$$ph.phase",
                    phase === "Playoff"
                      ? "Regular Season"
                      : phase === "Grand Final"
                        ? "Playoff"
                        : null
                  ]
                }
              }
            },
            0
          ]
        }
      }
    },
    // Only keep those who qualified for the current phase
    {
      $match: {
        $or: [
          { "prevPhaseData.qualifiedForNextPhase": true },
          // For Regular Season, no previous phase exists
          { prevPhaseData: { $eq: null } }
        ]
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "userData"
      }
    },
    { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "teams",
        localField: "team",
        foreignField: "_id",
        as: "teamData"
      }
    },
    { $unwind: { path: "$teamData", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        season: 1,
        points: "$phaseData.points",
        user: "$user",
        divisionInRanking: "$phaseData.division",
        userName: {
          $cond: [
            { $ifNull: ["$userData", false] },
            { $concat: ["$userData.firstName", " ", "$userData.lastName"] },
            null
          ]
        },
        userEmail: "$userData.email",
        userProfilePicture: "$userData.profilePicture",
        team: "$team",
        teamName: "$teamData.name",
        teamBanner: "$teamData.banner",
        captain: "$teamData.captain",
        teamFirstParticipantEmail: {
          $arrayElemAt: ["$teamData.participants.email", 0]
        }
      }
    },
    { $sort: { points: -1 } }
  ];


  // 1) Get full sorted rankings (no pagination)
  const fullRankings = await Ranking.aggregate(basePipeline);
  const totalRecords = fullRankings.length;
  const totalPage = Math.ceil(totalRecords / limit);

  // 2) Add rank, percentile, division to full set
  const enrichedFull = fullRankings.map((r, index) => {
    const rank = index + 1;
    const percentile = ((totalRecords - index) / totalRecords) * 100;

    let division = "Bronze";
    if (percentile >= 80) division = "Diamond";
    else if (percentile >= 50) division = "Platinum";

    return {
      ...r,
      // rank,
      percentile: percentile.toFixed(2),
      suggestedDivision: division
    };
  });

  // 3) Apply pagination after enrichment
  const rankings = enrichedFull.slice(skip, skip + limit);

  return {
    rankings,
    page,
    limit,
    totalPage,
    totalRecords,
    hasNextPage: page < totalPage
  };
};


export const giveDivision = async (rankingId, division, phase, seasonId) => {
  let ranking = await Ranking.findOne({ _id: rankingId, season: seasonId });
  if (phase === "Regular Season") {
    const phase = ranking.phases.find(p => p.phase === "Regular Season");
    if (phase) {
      if (ranking.user) {
        let updateUser = await updateUserDivision(ranking.user, division);
      }
      if (ranking.team) {
        let updateTeam = await updateTeamDivision(ranking.team, division);
      }
      phase.division = division;
      phase.qualifiedForNextPhase = true;

    }

    if (phase.qualifiedForNextPhase) {
      const nextPhase = ranking.phases.find(p => p.phase === "Playoff");
      if (nextPhase) {
        nextPhase.previousPhasePoints = phase.points;
      }
    }
  }
  if (phase === "Playoff") {
    const phase = ranking.phases.find(p => p.phase === "Playoff");
    const previousPhase = ranking.phases.find(p => p.phase === "Regular Season");
    if (phase) {
      // if (ranking.user) {
      //   let updateUser = await updateUserDivision(ranking.user, division);
      // }
      // if (ranking.team) {
      //   let updateTeam = await updateTeamDivision(ranking.team, division);
      // }

      phase.division = previousPhase.division;
      phase.inGrandFinal = true;
      phase.qualifiedForNextPhase = true;
    }
    if (phase.qualifiedForNextPhase) {
      const nextPhase = ranking.phases.find(p => p.phase === "Grand Final");
      if (nextPhase) {
        nextPhase.previousPhasePoints = phase.points;
      }
    }
  }

  await ranking.save();
  return "Division updated successfully";
}


export const getRankingsByFilter = async (filters) => {
  let { season, category, phase, workoutId, year, boxName, city, country, page = 1, limit = 10 } = filters;
  // if(season && category) {}
  let usersId = await getParticipantsByCategoryAndSeason(season, category);
  let teamsId = await getTeamsByCategoryAndSeason(season, category);
  let userIds = usersId.map(p => p.user);
  let teamIds = teamsId.map(t => t._id);
  if (boxName) {
    let users = await getUsersByBoxName(boxName);
    const boxUserIds = users.map(u => u._id.toString());
    userIds = userIds.filter(id => boxUserIds.includes(id.toString()));
    // team has participant[0].user.boxName
    const boxTeamIds = teamsId.filter(t => t.participants && t.participants.length > 0 && boxUserIds.includes(t.participants[0].user.toString())).map(t => t._id.toString());
    teamIds = teamIds.filter(id => boxTeamIds.includes(id.toString()));
  }
  if (city) {
    let users = await getUsersByCity(city);
    const cityUserIds = users.map(u => u._id.toString());
    userIds = userIds.filter(id => cityUserIds.includes(id.toString()));
    // team has participant[0].user.city
    const cityTeamIds = teamsId.filter(t => t.participants && t.participants.length > 0 && cityUserIds.includes(t.participants[0].user.toString())).map(t => t._id.toString());
    teamIds = teamIds.filter(id => cityTeamIds.includes(id.toString()));
  }
  if (country) {
    let users = await getUsersByCountry(country);
    const countryUserIds = users.map(u => u._id.toString());
    userIds = userIds.filter(id => countryUserIds.includes(id.toString()));
    // team has participant[0].user.country
    const countryTeamIds = teamsId.filter(t => t.participants && t.participants.length > 0 && countryUserIds.includes(t.participants[0].user.toString())).map(t => t._id.toString());
    teamIds = teamIds.filter(id => countryTeamIds.includes(id.toString()));
  }
  let query = {
    season: season,
    $or: [{ user: { $in: userIds } }, { team: { $in: teamIds } }],
  };
  if (phase) query["phases.phase"] = phase;
  if (workoutId) query["phases.workouts.workout"] = workoutId;
  if (year) {
    const start = new Date(`${year}-01-01`);
    const end = new Date(`${year}-12-31`);
    query["createdAt"] = { $gte: start, $lte: end };
  }
  const rankings = await getPopulatedRankings(query, page, limit);
  return rankings;
};
export const modifyRanking = async () => {

  let rankings;
  try {
    rankings = await Ranking.find({});
  } catch (err) {
    console.error("❌ Error fetching rankings:", err);
    return;
  }

  for (const ranking of rankings) {

    // Handle user rankings
    if (ranking?.user) {
      let user;
      try {
        user = await User.findById(ranking.user);
      } catch (err) {
        console.error(`❌ Error fetching user ${ranking.user}:`, err);
      }

      if (!user) {
        console.warn(`⚠️ User not found for ranking ${ranking._id}, deleting...`);
        await Ranking.deleteOne({ _id: ranking._id });
        continue;
      }

      let participation;
      try {
        participation = await Participation.findOne({ user: ranking.user, season: ranking.season });
      } catch (err) {
        console.error(`❌ Error fetching participation for user ${ranking.user}:`, err);
      }

      if (!participation || !participation.payment) {
        console.warn(`⚠️ User ${ranking.user} has no valid participation/payment, deleting ranking ${ranking._id}...`);
        await Ranking.deleteOne({ _id: ranking._id });
        continue;
      }
    }

    // Handle team rankings
    if (ranking?.team) {
      let team;
      try {
        team = await Team.findById(ranking.team);
      } catch (err) {
        console.error(`❌ Error fetching team ${ranking.team}:`, err);
      }

      if (!team) {
        console.warn(`⚠️ Team not found for ranking ${ranking._id}, deleting...`);
        await Ranking.deleteOne({ _id: ranking._id });
        continue;
      }

      const captainParticipant = team?.participants?.find(p => p?.isOwner);
      if (!captainParticipant || !captainParticipant.payment) {
        console.warn(`⚠️ Team captain missing payment for team ${ranking.team}, deleting ranking ${ranking._id}...`);
        await Ranking.deleteOne({ _id: ranking._id });
        continue;
      }
    }

    // Reset phase points and workouts
    let modified = false;
    if (Array.isArray(ranking?.phases) && ranking.phases.length > 0) {
      for (let phase of ranking.phases) {
        if (!phase) continue; // safeguard null phases
        if (phase.points !== 0 || (Array.isArray(phase.workouts) && phase.workouts.length > 0)) {
          phase.points = 0;
          phase.division = null;
          phase.workouts = [];
          modified = true;
        }
      }
    }

    if (modified) {
      try {
        await ranking.save();
      } catch (err) {
        console.error(`❌ Error saving ranking ${ranking._id}:`, err);
      }
    } else {
      // console.log(`ℹ️ No modifications needed for ranking: ${ranking._id}`);
    }
  }

  return { message: "modifyRanking job completed" };
};

export const getUserRanking = async (userId) => {
  const ranking = await Ranking.findOne({
    user: userId
  });
  return ranking;
}

export const getTeamRanking = async (teamId) => {
  const ranking = await Ranking.findOne({
    team: teamId
  });
  return ranking;
}


export const checkRankingPoints = async ({ seasonId }) => {
  let rankings = await getRankingsFromDB({
    season: seasonId,
  });
  for (let ranking of rankings) {
    let regularPhasePoints = 0;
    let playoffPhasePoints = 0;
    let grandFinalPhasePoints = 0;
    //check the previous phase points are equal to current phase points
    for (let i = 0; i < ranking.phases.length; i++) {
      let phase = ranking.phases[i];
      if (phase.phase === "Regular Season") {
        regularPhasePoints = phase.points;
      } else if (phase.phase === "Playoff") {
        playoffPhasePoints = phase.points;
        if (phase.previousPhasePoints !== regularPhasePoints) {
          phase.previousPhasePoints = regularPhasePoints;
          await Ranking.updateOne(
            { _id: ranking._id, "phases.phase": "Playoff" },
            { $set: { "phases.$.previousPhasePoints": regularPhasePoints } }
          );
        }
      } else if (phase.phase === "Grand Final") {
        grandFinalPhasePoints = phase.points;
        if (phase.previousPhasePoints !== playoffPhasePoints) {
          phase.previousPhasePoints = playoffPhasePoints;
          await Ranking.updateOne(
            { _id: ranking._id, "phases.phase": "Grand Final" },
            { $set: { "phases.$.previousPhasePoints": playoffPhasePoints } }
          );
        }
      }
    }


  } return "Ranking points check completed";

}