import "server-only";
import { cookies } from "next/headers";
import { childSchema, type Child } from "@/lib/child";
import { redis } from "@/lib/redis";

const COOKIE_NAME = "lnb_session";
const TTL_SECONDS = 24 * 60 * 60;
const SESSION_ID_PATTERN = /^[0-9a-f-]{36}$/;

const key = (id: string) => `session:${id}`;

// The browser only ever holds a random id; the child's data stays in Redis
// and expires on its own after 24 hours.
export async function createSession(child: Child): Promise<void> {
  const id = crypto.randomUUID();
  await redis.set(key(id), child, { ex: TTL_SECONDS });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function getSessionChild(): Promise<Child | null> {
  const cookieStore = await cookies();
  const id = cookieStore.get(COOKIE_NAME)?.value;
  if (!id || !SESSION_ID_PATTERN.test(id)) return null;

  const stored = await redis.get(key(id));
  const parsed = childSchema.safeParse(stored);
  return parsed.success ? parsed.data : null;
}
