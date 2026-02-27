// config/redisClient.ts
import { createClient } from "redis";

let redisClient = null;

const getRedisClient = async () => {
  if (!redisClient) {
    redisClient = createClient();

    redisClient.on("error", (err) => {
      console.error("Redis Client Error:", err);
    });

    await redisClient.connect();
  }

  return redisClient;
};

export default getRedisClient;
