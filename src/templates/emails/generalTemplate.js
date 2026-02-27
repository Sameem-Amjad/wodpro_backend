export const generalInfoTemplate = (
    userName,
    title,
    mainContent,
    ctaText = "Go to App",
    ctaLink = "#"
) => {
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
        <td style="padding: 20px; text-align: center; background-color: #003366; color: white;">
          <h2>WOD PRO League</h2>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <h3>Hello ${userName},</h3>

          <p style="font-size: 18px; color: #333; font-weight: bold;">
            ${title}
          </p>
          
          <p style="color: #555; line-height: 1.6;">
            ${mainContent}
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${ctaLink}" style="padding: 12px 24px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 4px;">
              ${ctaText}
            </a>
          </div>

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