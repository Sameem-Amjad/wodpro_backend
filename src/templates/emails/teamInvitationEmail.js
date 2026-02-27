import { DEFAULT_IMAGES } from "../../constants/common.js";

const { LOGO } = DEFAULT_IMAGES;

export const teamInvitationEmailTemplate = ({
  recipientName,
  teamName,
  captainName,
  inviteLink,
}) => `
  <!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>WodPro League Team Invitation</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #F8F8F8;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 30px auto;
        background-color: #ffffff;
        padding: 0;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }
      .header-image {
        width: 100%;
        display: block;
        max-height: 180px;
        object-fit: cover;
      }
      .content {
        padding: 30px;
        font-size: 16px;
        color: #333333;
      }
      .content h1 {
        color: #B6B5FF;
        font-size: 24px;
      }
      .button {
        display: inline-block;
        margin-top: 25px;
        padding: 12px 24px;
        background-color: #B6B5FF;
        color: #ffffff;
        text-decoration: none;
        border-radius: 6px;
        font-weight: bold;
      }
      .footer {
        margin-top: 40px;
        font-size: 12px;
        color: #999999;
        text-align: center;
        padding-bottom: 20px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <img class="header-image" src=${LOGO} alt="WodPro League" />
      <div class="content">
        <h1>You're Invited!</h1>
        <p>Hi <strong>${recipientName}</strong>,</p>
        <p>
          You’ve been invited to join the team <strong>${teamName}</strong> in the
          upcoming <strong>WodPro League</strong> by Captain <strong>${captainName}</strong>.
        </p>
        <p>
          Click the button below to view the team details and accept the invitation:
        </p>
        <p style="text-align: center;">
          <a class="button" href=${inviteLink} target="_blank">Accept Invitation</a>
        </p>
        <p>If you weren't expecting this, feel free to ignore this message.</p>
        <p>Good luck and get ready to compete!</p>
        <p>— The WodPro Team</p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} WodPro League. All rights reserved.
      </div>
    </div>
  </body>
</html>
`;
