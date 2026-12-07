"use client";

import { useVoiceAssistant, VideoTrack } from "@livekit/components-react";
import {
  createAudioAnalyser,
  type LocalAudioTrack,
  type LocalVideoTrack,
} from "livekit-client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PhoneIcon } from "@/components/PhoneIcon";
import type { Character } from "@/lib/characters";
import { CameraIcon, MicIcon } from "./icons";

type Props = {
  character: Character;
  microphone: LocalAudioTrack | null;
  camera: LocalVideoTrack | null;
  onHangUp: () => void;
};

// Phones: the character fills the screen and the controls float on top.
// Larger screens: a framed video on the night sky with controls below it.
export function LiveCall({ character, microphone, camera, onHangUp }: Props) {
  const { state, videoTrack } = useVoiceAssistant();
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  async function toggleMic() {
    if (!microphone) return;
    await (micOn ? microphone.mute() : microphone.unmute());
    setMicOn(!micOn);
  }

  async function toggleCamera() {
    if (!camera) return;
    await (cameraOn ? camera.mute() : camera.unmute());
    setCameraOn(!cameraOn);
  }

  const statusText = !micOn
    ? "Mikrofon jest wyciszony"
    : state === "speaking"
      ? `${character.shortName} mówi…`
      : `${character.shortName} słucha. Mów śmiało!`;

  return (
    <main className="flex flex-1 flex-col lg:items-center lg:justify-center lg:gap-6 lg:px-16 lg:pt-6 lg:pb-8">
      <h1 className="sr-only">Rozmowa: {character.name}</h1>

      <div className="fixed inset-0 overflow-hidden bg-night lg:relative lg:inset-auto lg:aspect-video lg:w-[min(100%,72rem,calc((100dvh_-_15rem)*16/9))] lg:rounded-[2rem] lg:border lg:border-cream/50 lg:shadow-2xl">
        {videoTrack ? (
          <VideoTrack
            trackRef={videoTrack}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Image
              src={character.portrait}
              alt=""
              width={512}
              height={512}
              sizes="224px"
              className="size-56 rounded-full border-4 border-cream"
            />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/50 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-black/70 to-transparent lg:hidden"
        />

        <p className="absolute inset-x-0 top-[max(1rem,env(safe-area-inset-top))] mx-auto flex w-fit items-center gap-3 rounded-full bg-black/45 px-5 py-2.5 backdrop-blur-md lg:top-6 lg:left-6 lg:mx-0">
          <span aria-hidden="true" className="size-3 rounded-full bg-call" />
          <span>
            <span className="font-serif font-semibold">{character.name}</span>
            <span className="text-cream/85"> · Biegun Północny</span>
          </span>
        </p>

        {camera && cameraOn && (
          <div className="absolute top-20 right-4 aspect-[3/4] w-28 overflow-hidden rounded-2xl border-2 border-cream/90 shadow-xl lg:top-auto lg:right-6 lg:bottom-6 lg:aspect-video lg:w-60">
            <SelfView track={camera} />
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 flex flex-col items-center gap-5 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:static lg:flex-col-reverse lg:gap-4 lg:p-0">
        <p
          aria-live="polite"
          className="text-lg text-shadow-md text-shadow-night lg:text-xl"
        >
          {statusText}
        </p>
        <div className="flex items-center gap-8">
          <ControlButton
            label={micOn ? "Wycisz mikrofon" : "Włącz mikrofon"}
            off={!micOn}
            onClick={toggleMic}
          >
            <MicIcon off={!micOn} className="size-7" />
            {microphone && micOn && <VoiceRing track={microphone} />}
          </ControlButton>
          <ControlButton
            label={cameraOn ? "Wyłącz kamerę" : "Włącz kamerę"}
            off={!cameraOn}
            disabled={!camera}
            onClick={toggleCamera}
          >
            <CameraIcon off={!cameraOn || !camera} className="size-7" />
          </ControlButton>
          <button
            type="button"
            aria-label="Rozłącz"
            onClick={onHangUp}
            className="flex size-16 items-center justify-center rounded-full bg-hangup shadow-xl transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream lg:size-18"
          >
            <PhoneIcon className="size-8 rotate-[135deg]" />
          </button>
        </div>
      </div>
    </main>
  );
}

function ControlButton({
  label,
  off,
  disabled,
  onClick,
  children,
}: {
  label: string;
  off: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative flex size-16 items-center justify-center rounded-full border border-cream/30 shadow-xl backdrop-blur-md transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream disabled:opacity-40 lg:size-18 ${off ? "bg-cream text-night" : "bg-night/50 hover:bg-night/70"}`}
    >
      {children}
    </button>
  );
}

// The child's own camera, shown mirrored like in a mirror. Local only.
function SelfView({ track }: { track: LocalVideoTrack }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    track.attach(element);
    return () => {
      track.detach(element);
    };
  }, [track]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      aria-hidden="true"
      className="size-full -scale-x-100 object-cover"
    />
  );
}

// A soft gold ring around the microphone button that follows the child's
// voice, so they can see they are being heard. Measured on the device and
// written straight to CSS variables, without re-rendering React every frame.
function VoiceRing({ track }: { track: LocalAudioTrack }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const { calculateVolume, cleanup } = createAudioAnalyser(track);
    let frame = 0;
    const draw = () => {
      const level = Math.min(1, calculateVolume() * 5);
      ref.current?.style.setProperty("--level", level.toFixed(2));
      ref.current?.style.setProperty("--grow", (1 + level * 0.3).toFixed(2));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      void cleanup();
    };
  }, [track]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 rounded-full border-3 border-gold opacity-(--level) motion-safe:scale-(--grow)"
    />
  );
}
