import { Redis } from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null
});

redis.on("connect", () => {
  console.log("Redis socket connected");
});

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

