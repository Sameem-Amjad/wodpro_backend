import jwksClient from "jwks-rsa";
import { decodeToken } from "../../../utils/common/jwt.utils.js";
import jwt from "jsonwebtoken";

const appleJwksClient = jwksClient({
  jwksUri: "https://appleid.apple.com/auth/keys",
  cache: true,
  cacheMaxAge: 86400000, // 24 hours
});

export const verifyAppleToken = async (idToken) => {
  try {
    const decodedToken = decodeToken(idToken);

    const { kid } = decodedToken.header;

    const key = await appleJwksClient.getSigningKey(kid);
    const signingKey = key.getPublicKey();

    const payload = jwt.verify(idToken, signingKey, {
      algorithms: ["RS256"],
      issuer: "https://appleid.apple.com",
      audience: process.env.APPLE_CLIENT_ID,
    });

    return payload;
  } catch (error) {
    console.error("Apple token verification failed:", error);
    return null;
  }
};
