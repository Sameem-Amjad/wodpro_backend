import { OAuth2Client } from "google-auth-library";
import ENV from "../../../constants/ENV.js";

const client = new OAuth2Client(ENV.Google.WebClientId);

export const verifyGoogleToken = async (authCode) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken: authCode,
      audience: [
        ENV.Google.WebClientId,
        ENV.Google.AndroidClientId,
        ENV.Google.IOSClientId,
      ],
    });

    return ticket.getPayload();
  } catch (error) {
    console.error("Error verifying Google token:", error);
    throw new Error("Invalid Google token");
  }
};
