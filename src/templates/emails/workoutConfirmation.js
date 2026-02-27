export const workoutConfirmation = (userName, workoutTitle, workoutDate, title, message) => {
    const year = new Date().getFullYear();

    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>WOD PRO - ${title}</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f6f9fc; padding: 20px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
      <tr>
        <td style="padding: 20px; text-align: center; background-color: #000000ff; color: #fff; font-size: 24px;">
          <h2>✅ ${title}!</h2>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <h3>Awesome, ${userName}!</h3>

          <p>
            ${message}
          </p>

          <p><strong>Workout:</strong> ${workoutTitle}</p>
          <p><strong>Date:</strong> ${workoutDate}</p>

          

          <p style="font-size: 14px; color: #555;">
            Keep pushing your limits!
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

// <div style="text-align: center; margin: 30px 0;">
//     <a href="${viewProgressLink}" style="padding: 12px 24px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 4px;">
//         View My Progress
//     </a>
// </div>