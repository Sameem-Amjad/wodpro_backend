import * as contactUsRepository from "../../../repositories/contactUs/contactUs.repository.js";
import { sendEmail } from "../../../services/email.service.js";
import ENV from "../../../constants/ENV.js";
import { contactUsEmailTemplate } from "../../../templates/emails/contactUsEmail.js";

export const saveContactUs = async (data) => {
  await Promise.all([
    contactUsRepository.saveContactUs(data),
    sendEmail(
      ENV.AdminMail,
      `New Contact Request from ${data.firstName} ${data.lastName}`,
      contactUsEmailTemplate(data),
      data.email
    ),
  ]);
  return true;
};
