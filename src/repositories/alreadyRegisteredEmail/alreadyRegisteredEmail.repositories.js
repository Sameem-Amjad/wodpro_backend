import AlreadyRegisteredEmail from "../../models/alreadyRegisteredEmails.model.js";

export const findAlreadyRegisteredEmail = async (email) => {
    return await AlreadyRegisteredEmail.findOne({ email }) ? true : false;
};
