import Follow from "../../models/follow.model.js";

export const createFollow = async (payload) => {
  let follow = new Follow(payload);
  follow = await follow.save();

  follow = await Follow.findById(follow._id)
    .populate("follower", "firstName email")
    .populate("followingUser", "firstName email")
    .populate("followingTeam", "name");

  return follow;
};

export const findFollow = async (query) => {
  const follow = await Follow.findOne(query)
    .populate("follower", "firstName email")
    .populate("followingUser", "firstName email")
    .populate("followingTeam", "name");
  return follow;
};

export const getFollowings = async (followerId) => {
  const follows = await Follow.find({ follower: followerId });
  return follows;
};

export const deleteFollow = async (query) => {
  const follow = await Follow.findOneAndDelete(query);
  return follow;
};
