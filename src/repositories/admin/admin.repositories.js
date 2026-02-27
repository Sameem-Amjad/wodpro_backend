import User from "../../models/user.model.js";
import Participation from "../../models/participation.model.js";
import Team from "../../models/team.model.js";
import Workout from "../../models/workout.model.js";
import WorkoutSubmission from "../../models/workoutSubmission.model.js";
import Ranking from "../../models/ranking.model.js";
import teamModel from "../../models/team.model.js";

import { PARTICIPATION_CATEGORIES } from "../../constants/enums.js";
import { getParticipantsByCategoryAndSeason } from "../participation/participation.repository.js";
import { getTeamsByCategoryAndSeason } from "../team/team.repository.js";
import { getTopRankingParticipantsByIds } from "../ranking/ranking.repository.js";
import { getNumberOfWorkoutsInPhase } from "../workout/workout.repository.js";

export const getUserWorkoutStats = async ({
    page = 1,
    limit = 10,
    phase,
    category,
    searchName,
    isPaid,
    workoutTitle,
}) => {
    // 1. Get workouts based on filters
    const workoutQuery = {};
    if (phase) workoutQuery.phase = phase;
    if (workoutTitle) workoutQuery.title = workoutTitle;

    const workouts = await Workout.find(workoutQuery);
    const workoutIds = workouts.map((w) => w._id);

    // 2. Build participation query with category filter
    const participationQuery = {};
    if (category) participationQuery.category = category;

    // 3. Get all participations (without pagination first if we need to filter by searchName)
    let participations;
    if (searchName) {
        // If searchName is provided, we need to get all participations and filter after user lookup
        participations = await Participation.find(participationQuery).populate('payment');
    } else {
        isPaid === "true" ? participationQuery.payment = { $exists: true } : isPaid === "false" ? participationQuery.payment = { $exists: false } : null;
        // If no searchName, we can paginate participations directly
        participations = await Participation.find(participationQuery).populate('payment')
            .skip((page - 1) * limit)
            .limit(limit);

    }
    // 4. Process participations and apply searchName filter
    const results = [];
    for (const participation of participations) {
        const user = await User.findOne({ _id: participation.user, withDeleted: true });
        if (!user) continue;

        // Apply searchName filter if provided
        if (searchName) {
            const matchesSearch =
                user.firstName?.toLowerCase().includes(searchName.toLowerCase()) ||
                user.lastName?.toLowerCase().includes(searchName.toLowerCase());
            if (!matchesSearch) continue;
        }

        let teamName = "User";
        let teamCategory = null;
        if (participation.team) {
            const team = await Team.findById(participation.team);
            teamName = team ? team.name : "User";
            teamCategory = team ? team.category : null;
        }

        // Get submissions for this user for the workouts
        const submissionCount = await WorkoutSubmission.countDocuments({
            user: user._id,
            workout: { $in: workoutIds },
        });

        // If filtering by phase/title and user has no submissions, skip
        if ((phase || workoutTitle) && submissionCount === 0) continue;
        results.push({
            ...user.getEmailNameAndProfilePicture(),
            city: user.city,
            country: user.country,
            teamName,
            boxName: user.boxName,
            category: participation.team ? teamCategory : participation.category,
            submissionCount,
            totalWorkouts: workouts.length,
            paidAt: participation.payment ? participation.payment.createdAt : null,
            submissionRatio: `${submissionCount}/${workouts.length}`,
        });
    }



    // 5. Apply pagination to results if searchName was used
    let paginatedResults = results;
    let totalFiltered = results.length;

    if (searchName) {
        const skip = (page - 1) * limit;
        paginatedResults = results.slice(skip, skip + limit);
    }

    // 6. Get total count for pagination metadata
    let totalParticipations;
    if (searchName) {
        totalParticipations = totalFiltered;
    } else {
        totalParticipations = await Participation.countDocuments(participationQuery);
    }

    return {
        users: paginatedResults,
        page,
        limit,
        totalUsers: totalParticipations,
        totalPages: Math.ceil(totalParticipations / limit),
    };
};

export const getTeamsWorkoutStats = async ({
    page = 1,
    limit = 10,
    phase,
    category,
    searchName,
    workoutTitle,
}) => {
    // 1. Get workouts based on filters
    const workoutQuery = {};
    if (phase) workoutQuery.phase = phase;
    if (workoutTitle) workoutQuery.title = workoutTitle;
    const workouts = await Workout.find(workoutQuery);
    const workoutIds = workouts.map((w) => w._id);

    // 2. Get all participations with teams
    const participationQuery = { team: { $ne: null } };
    let participations = await Participation.find(participationQuery).populate('team');

    // 3. Filter by category if provided
    if (category) {
        participations = participations.filter(
            p => p.team && p.team.category === category
        );
    }

    // 4. Build results, filter by submission count if phase/title is provided
    let filteredResults = [];
    for (const participation of participations) {
        if (!participation.team) continue;
        let team = {};
        if (searchName) {
            team = await Team.findOne({
                _id: participation.team,
                $or: [
                    { name: { $regex: searchName, $options: "i" } },
                ]
            }).populate('participants.user').lean();
            if (!team) continue;
        } else {
            team = await Team.findById(participation.team).populate('participants.user').lean();
            if (!team) continue;
        }

        // Get captain info

        const captain = await User.findOne({ _id: team.captain, withDeleted: true });
        const captainInfo = captain
            ? {
                captainName: `${captain?.firstName || ""} ${captain?.lastName || ""}`.trim(),
                captainEmail: captain?.email || "",
                captainProfilePicture: captain?.profilePicture,
            }
            : {
                captainName: null,
                captainEmail: null,
                captainProfilePicture: null,
            };
        if (!team.participants[0].user) {
            team.participants[0].user = {
                ...team.participants[0].user,
                firstName: captain ? captain.firstName : "Deleted",
                lastName: captain ? captain.lastName : "User",
                email: captain?.email || "",
                profilePicture: captain?.profilePicture || null,
                city: captain ? captain.city : null,
                country: captain ? captain.country : null,
                _id: team.captain,
            };
        }

        // Get submissions for this team for the workouts
        const submissionCount = await WorkoutSubmission.countDocuments({
            team: team._id,
            workout: { $in: workoutIds },
        });

        // If filtering by phase/title and team has no submissions, skip
        if ((phase || workoutTitle) && submissionCount === 0) continue;

        filteredResults.push({
            teamId: team._id,
            teamName: team.name,
            category: team.category,
            ...captainInfo,
            banner: team.banner,
            teamMembers: team.participants.map(u => ({ name: `${u?.user?.firstName || ""} ${u?.user?.lastName || ""}`.trim(), email: u?.user?.email, profilePicture: u?.user?.profilePicture, city: u?.user?.city, country: u?.user?.country, _id: u?.user?._id, teamJoiningStatus: u?.status, isLeader: u?.isOwner, paidAt: u?.paidAt })),
            // submissionCount,
            // totalWorkouts: workouts.length,
            // submissionRatio: `${submissionCount}/${workouts.length}`,
        });

    }

    //5. Remove duplicate teams
    filteredResults = filteredResults.filter(
        (team, index, self) =>
            index === self.findIndex((t) => t.teamId.toString() === team.teamId.toString())
    );

    // 6. Pagination after all filters
    const totalTeams = filteredResults.length;
    const paginatedResults = filteredResults.slice((page - 1) * limit, page * limit);

    return {
        teams: paginatedResults,
        page,
        limit,
        totalTeams,
        totalPages: Math.ceil(totalTeams / limit),
    };
};

export const getParticipantsByCategoryAndDivisionFromDB = async ({

    seasonId = "",
    division = "",
    phase = ""
}) => {
    const categories = PARTICIPATION_CATEGORIES;
    const results = [];
    for (const category of categories) {
        // get teams for category and season
        const users = await getParticipantsByCategoryAndSeason(seasonId, category);
        // get users for category and season
        const teams = await getTeamsByCategoryAndSeason(seasonId, category);

        let unPaidUsers = users.filter(u => !u.payment);
        let unPaidTeams = teams.filter(t => !t.participants[0].paidAt && t.participants[0].isOwner);
        const allParticipants = [...teams, ...users];
        let participantsCount = allParticipants.length;
        // let participantsCount = 0;
        // for (const participant of allParticipants) {
        //     if (participant.participants && participant.participants.length > 0) {
        //         participantsCount += participant.participants.length;
        //     } else {
        //         participantsCount += 1;
        //     }
        // }
        let numberOfWorkout = await getNumberOfWorkoutsInPhase(phase, seasonId);
        results.push({
            category,
            division: division || null,
            phase: phase || null,
            numberOfWorkouts: numberOfWorkout,
            participantCount: participantsCount,
            unPaidCount: unPaidUsers.length + unPaidTeams.length
        })
    }
    return results; // Return all results found
}

export const getTopRankingParticipantByCategory = async ({ category = "", phase = "", seasonId = "", page = 1, limit = 10 }) => {
    const userByCategoryAndSeason = await getParticipantsByCategoryAndSeason(seasonId, category);
    const teamByCategoryAndSeason = await getTeamsByCategoryAndSeason(seasonId, category);
    const allParticipants = [...userByCategoryAndSeason, ...teamByCategoryAndSeason];
    let ids = allParticipants.map(p => p.user ? p.user : p._id);
    let ranking = await getTopRankingParticipantsByIds(ids, phase, seasonId, page, limit);
    return ranking;

}

export const getAllUsersFromDB = async () => {
    let participations = await Participation.find().populate('payment');
    let results = [];
    for (const participation of participations) {
        if (!participation.user) continue;
        const user = await User.findById(participation.user);
        if (!user) continue;

        let teamName = "User";
        let teamCategory = null;
        if (participation.team) {
            const team = await Team.findById(participation.team);
            teamName = team ? team.name || "Team" : "User";
            teamCategory = team ? team.category : null;
        }
        results.push({
            ...user.getEmailNameAndProfilePicture(),
            city: user?.city,
            country: user?.country,
            teamName,
            boxName: user?.boxName,
            category: participation.team ? teamCategory : participation.category,
            paidAt: participation?.payment ? participation.payment.createdAt : null,
        });
    }
    return results;
}