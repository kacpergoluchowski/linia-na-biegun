"use server";

import { CALL_MAX_SECONDS, reserveCallMinutes } from "@/lib/call-budget";
import { findCallableCharacter } from "@/lib/characters";
import { createCall, type CallConnection } from "@/lib/livekit";
import { isRateLimited } from "@/lib/rate-limit";
import { getSessionChild } from "@/lib/session";

export type StartCallError =
  "session" | "unavailable" | "busy" | "off" | "budget";

export type StartCallResult =
  ({ ok: true } & CallConnection) | { ok: false; error: StartCallError };

// Checks are ordered from cheapest to most expensive; the budget is reserved
// last, so a rejected request never uses up minutes.
export async function startCall(characterId: string): Promise<StartCallResult> {
  const character = findCallableCharacter(characterId);
  if (!character) return { ok: false, error: "unavailable" };

  if (await isRateLimited("call")) return { ok: false, error: "busy" };

  const child = await getSessionChild();
  if (!child) return { ok: false, error: "session" };

  const blocked = await reserveCallMinutes();
  if (blocked) return { ok: false, error: blocked };

  const connection = await createCall(character.id, child, CALL_MAX_SECONDS);
  return { ok: true, ...connection };
}
