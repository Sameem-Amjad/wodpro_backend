export const challengeWinner = (
    userName,
    createdBy,
    challengeTitle,
    startDate,
    endDate,
    challengeDescription,
    position, // e.g., "1st Place", "2nd Place", "Champion"
    createdByIsAdmin = false
) => {
    const year = new Date().getFullYear();

    // Who is announcing the winner
    const announcerPhrase = createdByIsAdmin
        ? "by <strong>WOD PRO Admin Team</strong>"
        : `by <strong>${createdBy}</strong>`;

    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>WOD PRO Challenge Winner</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f6f9fc; padding: 20px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
      <tr>
        <td style="padding: 20px; text-align: center; background-color: #28a745; color: white;">
          <h2>🥇 WOD PRO Challenge Winner</h2>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <h3>Congratulations ${userName}!</h3>

          <p>
            You have achieved <strong>${position}</strong> in the challenge announced ${announcerPhrase}.
          </p>

          <p><strong>Challenge Title:</strong> ${challengeTitle}</p>
          <p><strong>Start Date:</strong> ${startDate}</p>
          <p><strong>End Date:</strong> ${endDate}</p>
          <p><strong>Challenge Summary:</strong></p>
          <p>${challengeDescription}</p>

          <div style="text-align: center; margin: 30px 0;">
            <span style="display: inline-block; padding: 12px 24px; background-color: #ffc107; color: #000; font-weight: bold; border-radius: 4px;">
              🏆 ${position} Winner
            </span>
          </div>

          <p style="font-size: 14px; color: #555;">
            Keep up the great work and continue pushing your limits. The WOD PRO League is proud of your performance!
          </p>
        </td>
      </tr>
      <tr>
        <td style="background-color: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #888;">
          © ${year} WOD PRO League. All rights reserved.
        </td>
      </tr>
    </table>
  </body>
</html>`;
};
