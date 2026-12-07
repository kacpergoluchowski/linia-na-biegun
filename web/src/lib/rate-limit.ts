import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { headers } from "next/headers";
import { redis } from "@/lib/redis";

// Abuse protection per IP, not a user-facing limit. A family that calls a few
// times in a row never hits it; a script does.
const limiters = {
  form: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "ratelimit:form",
  }),
  call: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(6, "10 m"),
    prefix: "ratelimit:call",
  }),
};

// Vercel sets x-real-ip itself; x-forwarded-for is only a fallback because
// clients can prepend their own values to it on other hosts.
async function clientIp(): Promise<string> {
  const headerStore = await headers();
  return (
    headerStore.get("x-real-ip") ??
    headerStore.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

export async function isRateLimited(
  action: keyof typeof limiters,
): Promise<boolean> {
  const { success } = await limiters[action].limit(await clientIp());
  return !success;
}
