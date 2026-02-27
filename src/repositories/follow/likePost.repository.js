import PostLike from "../../models/PostLike.model.js";

export const getPostLike = async (payload) => {
  return PostLike.findOne(payload);
};

export const deletePostLike = async (payload) => {
  return PostLike.deleteOne(payload);
};

export const createPostLike = async (payload) => {
  return PostLike.create(payload);
};

export const getPostLikesDetails = async (payload) => {
  const likes = await PostLike.find(payload).populate(
    "user",
    "firstName lastName profilePicture"
  );
  return likes;
};
