export const challengeRemoval = (userName, challengeTitle) => {
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>WOD PRO Challenge Update</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f6f9fc; padding: 20px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
      <tr>
        <td style="padding: 20px; text-align: center; background-color: #003366; color: white;">
          <h2>📣 WOD PRO Challenge Update</h2>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <h3>Hello ${userName},</h3>

          <p>
            We wanted to inform you that you have been <strong>removed</strong> from the following challenge:
          </p>

          <p><strong>Challenge Title:</strong> ${challengeTitle}</p>

          <p style="margin-top: 25px;">
            If you believe this was a mistake or have any questions, feel free to reach out to our support team.
          </p>

          <p style="font-size: 14px; color: #555;">
            Keep pushing your limits — we hope to see you in future challenges!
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
