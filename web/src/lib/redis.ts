import "server-only";
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  throw new Error(
    "Brak UPSTASH_REDIS_REST_URL lub UPSTASH_REDIS_REST_TOKEN w .env.local",
  );
}

export const redis = new Redis({ url, token });
