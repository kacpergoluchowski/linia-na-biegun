import "server-only";
import {
  AccessToken,
  AgentDispatchClient,
  TrackSource,
} from "livekit-server-sdk";
import type { Child } from "@/lib/child";

// Must match AGENT_NAME in agent/src/agent.py.
const AGENT_NAME = "linia-na-biegun";
// Only the window for joining the room; the call itself may last longer.
const TOKEN_TTL = "10m";

const { url, apiKey, apiSecret } = readConfig();

function readConfig() {
  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!url || !apiKey || !apiSecret) {
    throw new Error(
      "Brak LIVEKIT_URL, LIVEKIT_API_KEY lub LIVEKIT_API_SECRET w .env.local",
    );
  }
  return { url, apiKey, apiSecret };
}

const dispatchClient = new AgentDispatchClient(url, apiKey, apiSecret);

export type CallConnection = { serverUrl: string; token: string };

// Each call gets its own random room. The child's data goes to the agent
// through the dispatch, server to server, so it never reaches the browser.
// The browser only gets a short-lived token for that one room.
export async function createCall(
  characterId: string,
  child: Child,
  maxSeconds: number,
): Promise<CallConnection> {
  const room = `call-${crypto.randomUUID()}`;

  await dispatchClient.createDispatch(room, AGENT_NAME, {
    metadata: JSON.stringify({ character: characterId, child, maxSeconds }),
  });

  const token = new AccessToken(apiKey, apiSecret, {
    identity: `child-${crypto.randomUUID()}`,
    ttl: TOKEN_TTL,
  });
  token.addGrant({
    room,
    roomJoin: true,
    canSubscribe: true,
    // The child only sends their voice: no camera, screen or data messages.
    canPublish: true,
    canPublishSources: [TrackSource.MICROPHONE],
    canPublishData: false,
  });

  return { serverUrl: url, token: await token.toJwt() };
}
