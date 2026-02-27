import nodemailer from "nodemailer";
import ENV from "../constants/ENV.js";

const configOptions = {
  host: ENV.SMTP.Host,
  port: parseInt(ENV.SMTP.Port) || 587,
  secureConnection: ENV.SMTP.Secure === "true", // true for 465, false for other ports
  auth: {
    user: ENV.SMTP.User,
    pass: ENV.SMTP.Password,
  },
  tls: {
    rejectUnauthorized: false,
  },
  debug: true,
};

const transporter = nodemailer.createTransport(configOptions);

export default transporter;
