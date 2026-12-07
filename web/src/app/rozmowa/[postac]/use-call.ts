"use client";

import {
  createLocalTracks,
  DisconnectReason,
  LocalAudioTrack,
  LocalVideoTrack,
  Room,
  RoomEvent,
  VideoPresets,
  type LocalTrack,
} from "livekit-client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { startCall, type StartCallError } from "./actions";

export type CallEnd =
  | "ended"
  | "mic"
  | "dropped"
  | "no-answer"
  | Exclude<StartCallError, "session">;

export type CallStatus = "ringing" | "live" | CallEnd;

export type CallSnapshot = {
  room: Room;
  status: CallStatus;
  microphone: LocalAudioTrack | null;
  camera: LocalVideoTrack | null;
};

type PlacedCall = {
  isOver: () => boolean;
  hangUp: () => void;
  markAnswered: () => void;
};

// On LiveKit Cloud's free plan an idle agent may take up to ~20 s to wake up,
// plus a few seconds for the avatar. The ringtone covers the wait.
const ANSWER_TIMEOUT_MS = 45_000;

// Places one call: microphone, server action, LiveKit room. Lives outside
// React and reports every change as a fresh snapshot. The camera stays on the
// device as a self-view and is never sent anywhere.
function placeCall(
  characterId: string,
  onChange: (snapshot: CallSnapshot) => void,
  onNoSession: () => void,
): PlacedCall {
  const room = new Room({ adaptiveStream: true });
  let snapshot: CallSnapshot = {
    room,
    status: "ringing",
    microphone: null,
    camera: null,
  };
  let over = false;
  let answered = false;
  let answerTimer: number | undefined;
  let localTracks: LocalTrack[] = [];

  const update = (change: Partial<CallSnapshot>) => {
    snapshot = { ...snapshot, ...change };
    onChange(snapshot);
  };

  const end = (status: CallEnd) => {
    if (over) return;
    over = true;
    clearTimeout(answerTimer);
    void room.disconnect();
    localTracks.forEach((track) => track.stop());
    update({ status });
  };

  // The agent deletes the room after its goodbye, or when the call fails.
  room.on(RoomEvent.Disconnected, (reason) => {
    const endedByAgent = reason === DisconnectReason.ROOM_DELETED;
    end(endedByAgent && answered ? "ended" : "dropped");
  });

  async function connect() {
    const tracks = await getMedia();
    if (!tracks) return end("mic");
    localTracks = tracks;
    if (over) return tracks.forEach((track) => track.stop());

    const microphone =
      tracks.find((track) => track instanceof LocalAudioTrack) ?? null;
    const camera =
      tracks.find((track) => track instanceof LocalVideoTrack) ?? null;
    update({ microphone, camera });

    const result = await startCall(characterId).catch(() => null);
    if (over) return;
    if (!result) return end("dropped");
    if (!result.ok) {
      if (result.error !== "session") return end(result.error);
      end("ended");
      return onNoSession();
    }

    try {
      await room.connect(result.serverUrl, result.token);
      if (microphone) await room.localParticipant.publishTrack(microphone);
    } catch {
      return end("dropped");
    }
    answerTimer = window.setTimeout(() => {
      if (!answered) end("no-answer");
    }, ANSWER_TIMEOUT_MS);
  }

  onChange(snapshot);
  void connect();

  return {
    isOver: () => over,
    hangUp: () => end("ended"),
    markAnswered: () => {
      if (over || answered) return;
      answered = true;
      clearTimeout(answerTimer);
      update({ status: "live" });
    },
  };
}

export function useCall(characterId: string) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<CallSnapshot | null>(null);
  const call = useRef<PlacedCall | null>(null);
  const pendingHangUp = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Leaving the page hangs up a moment later. React's development mode
    // remounts right away and keeps the call; a page that Next.js hid and
    // shows again later (React <Activity>) finds the call over and dials anew.
    clearTimeout(pendingHangUp.current);
    if (!call.current || call.current.isOver()) {
      call.current = placeCall(characterId, setSnapshot, () =>
        router.replace("/formularz"),
      );
    }
    const current = call.current;
    return () => {
      pendingHangUp.current = window.setTimeout(() => {
        current.hangUp();
        setSnapshot(null);
      });
    };
  }, [characterId, router]);

  const [actions] = useState(() => ({
    hangUp: () => call.current?.hangUp(),
    markAnswered: () => call.current?.markAnswered(),
  }));

  return { snapshot, ...actions };
}

// Asks for the microphone and camera in one prompt. Without a camera (or
// permission for it) the call still works; without a microphone it can't.
async function getMedia(): Promise<LocalTrack[] | null> {
  const audio = { echoCancellation: true, noiseSuppression: true };
  try {
    return await createLocalTracks({
      audio,
      video: { facingMode: "user", resolution: VideoPresets.h360.resolution },
    });
  } catch {
    return createLocalTracks({ audio }).catch(() => null);
  }
}
