export const challengeInvitation = (
  userName,
  createdBy,
  challengeTitle,
  startDate,
  endDate,
  challengeDescription,
  challengeLink,
  createdByIsAdmin = false
) => {
  const year = new Date().getFullYear();

  // Choose the sentence fragment based on who created the challenge
  const inviterPhrase = createdByIsAdmin
    ? "created by <strong>WOD PRO Admin Team</strong>"
    : `by <strong>${createdBy}</strong>`;

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>WOD PRO Challenge Invitation</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f6f9fc; padding: 20px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
      <tr>
        <td style="padding: 20px; text-align: center; background-color: #003366; color: white;">
          <h2>🏆 WOD PRO League Challenge</h2>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <h3>Hello ${userName},</h3>

          <p>
            You have been invited to join a new challenge ${inviterPhrase}!
          </p>

          <p><strong>Challenge Title:</strong> ${challengeTitle}</p>
          <p><strong>Start Date:</strong> ${startDate}</p>
          <p><strong>End Date:</strong> ${endDate}</p>
          <p><strong>Description:</strong></p>
          <p>${challengeDescription}</p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${challengeLink}" style="padding: 12px 24px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 4px;">
              Join Challenge
            </a>
          </div>

          <p style="font-size: 14px; color: #555;">
            Let the gains begin! We’re excited to see your performance.
          </p>
        </td>
      </tr>
      <tr>
        <td style="background-color: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #888;">
          © ${year} WOD PRO League. All rights reserved.
        </td>
      </tr>
    </table>
  </body>
</html>`;
};
