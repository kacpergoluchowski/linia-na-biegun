import "server-only";
import { redis } from "@/lib/redis";

// Hard cap on one call. The agent says goodbye shortly before it.
export const CALL_MAX_SECONDS = 300;

const CALL_MINUTES = CALL_MAX_SECONDS / 60;
const DAILY_MINUTES = Number(process.env.CALL_DAILY_MINUTES || "60");
if (!Number.isInteger(DAILY_MINUTES) || DAILY_MINUTES < 0) {
  throw new Error("CALL_DAILY_MINUTES w .env.local musi być liczbą minut");
}
// Kill switch: `SET calls:off 1` in the Upstash console stops new calls at once,
// `DEL calls:off` turns them back on. No redeploy needed.
const KILL_SWITCH_KEY = "calls:off";

export type CallBlock = "off" | "budget";

// Every call reserves its maximum length up front, so the daily budget can
// never be exceeded, even if all calls run to the end. One Redis round trip.
export async function reserveCallMinutes(): Promise<CallBlock | null> {
  const key = `calls:minutes:${polandDate()}`;
  const [off, used] = await redis
    .pipeline()
    .exists(KILL_SWITCH_KEY)
    .incrby(key, CALL_MINUTES)
    .expire(key, 2 * 24 * 60 * 60)
    .exec<[number, number, number]>();

  if (off) return "off";
  return used > DAILY_MINUTES ? "budget" : null;
}

// The budget resets at midnight Polish time, not UTC.
function polandDate(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Warsaw" });
}
