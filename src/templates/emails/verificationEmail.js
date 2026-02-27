import { DEFAULT_IMAGES } from "../../constants/common.js";

const { LOGO } = DEFAULT_IMAGES;

export const verificationEmailEmailTemplate = (otp) => {
  return `<html>
  <head>
    <title>Email Verification</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f7f8fa;">
    <div style="max-width: 600px; margin: 0 auto; padding: 30px; font-family: Arial, sans-serif; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
      
      <div style="text-align: center;">
        <img 
        src=${LOGO}     
        alt="WodPro League" 
             style="width: 100px; margin-bottom: 20px;" />
      </div>

      <h2 style="color: #333333; text-align: center;">Welcome to <span style="color: #B6B5FF;">WodPro League</span>!</h2>
      <p style="font-size: 16px; color: #555555; text-align: center;">
        We're thrilled to have you on board. Please use the following One-Time Password (OTP) to verify your email address:
      </p>

      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 24px; font-weight: bold; color: #ffffff; background-color: #B6B5FF; padding: 12px 30px; border-radius: 8px; letter-spacing: 2px;">
          ${otp}
        </span>
      </div>

      <p style="font-size: 15px; color: #666666; text-align: center;">
        This OTP is valid for 5 minutes. If you did not initiate this request, please disregard this message.
      </p>

      <hr style="border: none; border-top: 1px solid #eeeeee; margin: 40px 0;" />

      <p style="font-size: 12px; color: #aaaaaa; text-align: center;">
        &copy; <span id="year">${new Date().getFullYear()}</span> WodPro League. All rights reserved.
      </p>
    </div>
  </body>
</html>
`;
};
