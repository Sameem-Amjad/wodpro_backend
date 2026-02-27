export const contactUsEmailTemplate = ({
  firstName,
  lastName,
  email,
  phoneNumber,
  reason,
  message,
}) => {
  return `<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;  padding: 5px;">
      <div style="max-width: 100vw; margin: auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
        <!-- Header -->
        <div style="background-color: #B6B5FF; padding: 24px 30px;">
          <h2 style="margin: 0; color: #ffffff; font-size: 24px;">📩 Contact Us Submission</h2>
        </div>

        <!-- Body -->
        <div style="padding: 30px;">
          <p style="margin: 0 0 10px;"><strong>Name:</strong> ${firstName} ${lastName}</p>
          <p style="margin: 0 0 10px;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 0 0 10px;"><strong>Phone:</strong> ${
            phoneNumber?.code || ""
          } ${phoneNumber?.number || ""}</p>
          <p style="margin: 0 0 10px;"><strong>Reason for Contact:</strong> ${reason}</p>

          <p style="margin: 20px 0 8px;"><strong>Message:</strong></p>
          <div style="background-color: #fefefe; border-left: 4px solid #B6B5FF; padding: 15px; font-size: 15px; line-height: 1.6; border-radius: 5px; white-space: pre-wrap;">
            ${message}
          </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #f5f5ff; padding: 20px 30px; text-align: center;">
          <p style="font-size: 12px; color: #999;">
            You received this message because someone submitted your contact form.
          </p>
          <p style="font-size: 12px; color: #999; margin-top: 10px;">
            &copy; ${new Date().getFullYear()} Wodpro. All rights reserved.
          </p>
        </div>
      </div>
    </div>`;
};
