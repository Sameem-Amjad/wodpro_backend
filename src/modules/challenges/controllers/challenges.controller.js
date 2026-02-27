import status from "http-status";
import ResponseHandler from "../../../utils/common/ResponseHandler.js";
import { responseMessages } from "../responses/challenges.responses.js";
import {
  addNewCategory,
  createChallenge,
  editCategory,
  getAllChallengesCategories,
  getChallengeRanking,
  getMyChallenges,
  getMyInvitedChallenges,
  respondToChallenge,
  savePaymentDetails,
  saveResults,
  updateChallenge,
  updateChallengeResult,
} from "../services/challenges.services.js";

export const handleAddNewCategory = async (req, res) => {
  try {
    const { name, unit } = req.body;

    const result = await addNewCategory({ name, unit });

    // Send a success response
    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.CATEGORY_ADDED,
      status.CREATED
    );
  } catch (error) {
    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetChallengeCategories = async (req, res) => {
  try {
    // Fetch all challenge categories from the service
    const categories = await getAllChallengesCategories();

    // Send a success response with the categories
    return ResponseHandler.success(
      res,
      categories,
      responseMessages.success.CATEGORIES_FETCHED,
      status.OK
    );
  } catch (error) {
    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleCreateChallenge = (createdByModel) => async (req, res) => {
  const data = {
    ...req.body,
    bannerPicture: req.files?.bannerPicture?.[0]?.location ?? null,
    createdBy: req.user._id,
    createdByModel,
  };

  if (createdByModel === "Admin") {
    data.inviteAllUsers = true;
  }

  try {
    const Challenge = await createChallenge(data);

    return ResponseHandler.success(
      res,
      Challenge,
      responseMessages.success.CHALLENGE_CREATED,
      status.CREATED
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUpdateChallenge = (updatedByModel) => async (req, res) => {
  const { challengeId } = req.params;
  const data = {
    ...req.body,
    updatedBy: req.user._id,
    updatedByModel,
  };

  const bannerPicture = req.files?.bannerPicture?.[0]?.location ?? null;
  if (bannerPicture) {
    data.bannerPicture = bannerPicture;
  }

  try {
    // Assuming updateChallenge is a function that handles updating the challenge
    const updatedChallenge = await updateChallenge(challengeId, data);
    return ResponseHandler.success(
      res,
      updatedChallenge,
      responseMessages.success.CHALLENGE_UPDATED,
      status.OK
    );
  } catch (error) {
    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleSavePaymentDetails = async (req, res) => {
  const data = req.body;
  data.user = req.user._id;

  try {
    // Assuming savePaymentDetails is a function that handles saving payment details
    const paymentDetails = await savePaymentDetails(data);

    return ResponseHandler.success(
      res,
      paymentDetails,
      responseMessages.success.PAYMENT_DETAILS_SAVED,
      status.CREATED
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetMyInvitedChallenges = async (req, res) => {
  const userId = req.user._id;

  try {
    // Fetch the challenges the user is invited to
    const challenges = await getMyInvitedChallenges(userId);

    // Send a success response with the challenges
    return ResponseHandler.success(
      res,
      challenges,
      responseMessages.success.INVITED_CHALLENGES_FETCHED,
      status.OK
    );
  } catch (error) {
    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetMyChallenges = async (req, res) => {
  const userId = req.user._id;
  try {
    // Fetch the challenges the user is invited to
    const challenges = await getMyChallenges(userId);

    // Send a success response with the challenges
    return ResponseHandler.success(
      res,
      challenges,
      responseMessages.success.MY_CHALLENGES_FETCHED,
      status.OK
    );
  } catch (error) {
    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleChallengeResponse = async (req, res) => {
  const { challengeId } = req.params;
  const userId = req.user._id;
  const { action } = req.body;

  try {
    // Assuming respondToChallenge is a function that handles the user's response to the challenge
    const updatedChallenge = await respondToChallenge(
      challengeId,
      userId,
      action
    );

    return ResponseHandler.success(
      res,
      updatedChallenge,
      action === "accepted"
        ? responseMessages.success.CHALLENGE_ACCEPTED
        : responseMessages.success.CHALLENGE_DECLINED,
      status.OK
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleSaveResults = async (req, res) => {
  const body = req.body;
  body.userId = req.user._id;

  try {
    const result = await saveResults(body);

    return ResponseHandler.success(
      res,
      result,
      responseMessages.success.RESULTS_SAVED,
      status.CREATED
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      error.status || status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleUpdateChallengeResult = async (req, res) => {
  const { resultId } = req.params;
  const body = req.body;

  try {
    // Assuming updateResult is a function that handles updating the challenge result
    const updatedResult = await updateChallengeResult(resultId, body);

    return ResponseHandler.success(
      res,
      updatedResult,
      responseMessages.success.RESULT_UPDATED,
      status.OK
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};

export const handleGetChallengeRanking = async (req, res) => {
  const { challengeId } = req.params;

  try {
    const ranking = await getChallengeRanking(challengeId);

    return ResponseHandler.success(
      res,
      ranking,
      responseMessages.success.RANKING_FETCHED,
      status.OK
    );
  } catch (error) {

    // Handle any errors that occur during the process
    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.INTERNAL_SERVER_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }
};



export const handleEditCateogry = async (req, res) => {
  const { categoryId, name, unit } = req.body

  try {
    const category = await editCategory(name, unit, categoryId)
    return ResponseHandler.success(
      res,
      category,
      responseMessages.success.CATEGORY_UPDATED,
      status.OK
    );
  }
  catch (error) {

    return ResponseHandler.fail(
      res,
      error.message || responseMessages.fail.CATEGORY_UPDATE_ERROR,
      status.INTERNAL_SERVER_ERROR
    );
  }

}