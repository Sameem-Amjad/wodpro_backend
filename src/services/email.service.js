import ENV from "../constants/ENV.js";
import { sendEmailToQueue } from "../utils/sqs/sendMailtoQueue.js";

export const sendEmail = (toEmail, subject, htmlContent, replyTo = null) => {
  const mailOptions = {
    from: `WOD PRO League -  <${ENV.SMTP.FROM}>`,
    to: toEmail,
    subject,
    html: htmlContent,
    ...(replyTo ? { replyTo } : {}),
  };

  try {
    sendEmailToQueue(mailOptions);
    // return await er.sendMail(mailOptions);
  } catch (error) {
    console.error("Email send error:", error);
    throw error;
  }
};
