import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { characters, findCallableCharacter } from "@/lib/characters";
import { CallScreen } from "./CallScreen";

type Props = { params: Promise<{ postac: string }> };

export function generateStaticParams() {
  return characters
    .filter((character) => character.callable)
    .map((character) => ({ postac: character.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const character = findCallableCharacter((await params).postac);
  return { title: character ? `Rozmowa: ${character.name}` : undefined };
}

// The page is static. The session and the daily budget are checked by the
// startCall action, at the moment the call is placed. The param is read
// inside Suspense so the shared prefetch keeps navigations instant.
export default function CallPage({ params }: Props) {
  return (
    <Suspense>
      <Call params={params} />
    </Suspense>
  );
}

async function Call({ params }: Props) {
  const character = findCallableCharacter((await params).postac);
  if (!character) notFound();

  return <CallScreen character={character} />;
}
