"use client";

import {
  RoomAudioRenderer,
  RoomContext,
  StartAudio,
  useVoiceAssistant,
} from "@livekit/components-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { PhoneIcon } from "@/components/PhoneIcon";
import type { Character } from "@/lib/characters";
import { CallEnded } from "./CallEnded";
import { LiveCall } from "./LiveCall";
import { useCall } from "./use-call";

// Before the call is placed (and when the server prerenders the page) only
// the ringing screen shows, so LiveKit runs in the browser alone.
export function CallScreen({ character }: { character: Character }) {
  const { snapshot, hangUp, markAnswered } = useCall(character.id);
  const status = snapshot?.status ?? "ringing";

  if (status !== "ringing" && status !== "live") {
    return <CallEnded character={character} end={status} />;
  }

  // Ringing stays first, so it is the same element from the first render
  // until the call is answered and its ringtone plays without restarting.
  return (
    <>
      {status === "ringing" && <Ringing character={character} />}
      {snapshot && (
        <RoomContext.Provider value={snapshot.room}>
          <RoomAudioRenderer />
          <AnswerWatcher onAnswered={markAnswered} />
          {status === "live" && (
            <LiveCall
              character={character}
              microphone={snapshot.microphone}
              camera={snapshot.camera}
              onHangUp={hangUp}
            />
          )}
          {/* Only shows up when the browser blocks sound until the first tap. */}
          <StartAudio
            label="Włącz dźwięk"
            className="fixed inset-x-0 top-1/2 z-20 mx-auto min-h-14 w-fit rounded-full bg-santa px-8 text-xl font-semibold shadow-2xl"
          />
        </RoomContext.Provider>
      )}
    </>
  );
}

// The character picks up once its agent is listening or speaking.
function AnswerWatcher({ onAnswered }: { onAnswered: () => void }) {
  const { state } = useVoiceAssistant();
  const answered =
    state === "listening" || state === "thinking" || state === "speaking";

  useEffect(() => {
    if (answered) onAnswered();
  }, [answered, onAnswered]);

  return null;
}

function Ringing({ character }: { character: Character }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
      <Ringtone />
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-4 border-gold/70 motion-safe:animate-ping"
        />
        <Image
          src={character.portrait}
          alt=""
          width={512}
          height={512}
          preload
          sizes="(min-width: 1024px) 224px, 160px"
          className="relative size-40 rounded-full border-4 border-cream shadow-2xl lg:size-56"
        />
      </div>

      <h1
        role="status"
        className="font-serif text-3xl font-semibold text-shadow-lg text-shadow-night lg:text-5xl"
      >
        Dzwonię do {character.nameGenitive}…
      </h1>

      {/* Leaving the page hangs up, so cancelling is just a link back. */}
      <Link
        href="/kontakty"
        aria-label="Anuluj połączenie"
        className="flex size-16 items-center justify-center rounded-full bg-hangup transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
      >
        <PhoneIcon className="size-8 rotate-[135deg]" />
      </Link>
    </main>
  );
}

// Started and stopped by an effect, not autoPlay: Next.js keeps a page you
// leave mounted but hidden (React <Activity>), and a hidden <audio> would keep
// ringing. Effects are cleaned up when the page hides, so the ringing stops.
function Ringtone() {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;
    // Browsers block sound on a direct visit without a tap; that's fine.
    audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  return <audio ref={ref} src="/sounds/ringing.mp3" loop aria-hidden="true" />;
}
