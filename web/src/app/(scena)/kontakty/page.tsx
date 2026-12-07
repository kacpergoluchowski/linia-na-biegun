import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { PhoneIcon } from "@/components/PhoneIcon";
import { characters, type Character } from "@/lib/characters";
import { getSessionChild } from "@/lib/session";

export const metadata: Metadata = {
  title: "Do kogo dzwonimy?",
};

export default function ContactsPage() {
  return (
    <PageTransition>
      <PageHeader
        action={{
          href: "/formularz",
          label: "Zmień dane dziecka",
          side: "right",
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-6 fill-none stroke-current stroke-2 lg:size-5"
            >
              <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
            </svg>
          ),
        }}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 lg:px-16">
        <div className="text-center">
          <h1 className="font-serif text-4xl font-semibold lg:text-6xl">
            <Suspense fallback="Do kogo dzwonimy?">
              <Greeting />
            </Suspense>
          </h1>
          <p className="mt-3 text-cream/80 lg:text-xl">
            Wybierz kontakt z Bieguna Północnego.
          </p>
        </div>

        <ul className="mt-8 grid gap-4 lg:mt-12 lg:grid-cols-3 lg:gap-8">
          {characters.map((character) => (
            <li key={character.id} className="flex">
              <ContactCard character={character} />
            </li>
          ))}
        </ul>
      </main>
    </PageTransition>
  );
}

// Uses the nominative ("Zosia, …") so names never need declining.
async function Greeting() {
  const child = await getSessionChild();
  if (!child) redirect("/formularz");

  return `${child.name}, do kogo dzwonimy?`;
}

function ContactCard({ character }: { character: Character }) {
  return (
    <article className="flex flex-1 items-center gap-4 rounded-3xl border border-cream/15 bg-night/70 p-4 shadow-2xl backdrop-blur-md lg:flex-col lg:gap-0 lg:p-8 lg:text-center">
      <Image
        src={character.portrait}
        alt=""
        width={512}
        height={512}
        sizes="(min-width: 1024px) 192px, 88px"
        className="size-22 shrink-0 rounded-full border-2 border-cream lg:size-48 lg:border-4"
      />

      <div className="min-w-0 flex-1 lg:mt-6">
        <h2 className="font-serif text-xl font-semibold lg:text-3xl">
          {character.name}
        </h2>
        <p className="mt-1 text-sm text-cream/80 lg:mt-2 lg:text-base">
          {character.description}
        </p>
        <p className="mt-2 flex items-center gap-2 text-sm lg:mt-4 lg:justify-center">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${character.callable ? "bg-call" : "bg-cream/40"}`}
          />
          {character.status}
        </p>
      </div>

      {character.callable ? (
        <Link
          href={`/rozmowa/${character.id}`}
          aria-label={`Zadzwoń: ${character.name}`}
          className={`${callButtonClasses} bg-call transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream`}
        >
          <PhoneIcon className="size-7 lg:size-6" />
          <span aria-hidden="true" className="hidden lg:inline">
            Zadzwoń
          </span>
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className={`${callButtonClasses} bg-cream/10 text-cream/40`}
        >
          <PhoneIcon className="size-7 lg:size-6" />
          <span className="hidden lg:inline">Wkrótce</span>
        </span>
      )}
    </article>
  );
}

const callButtonClasses =
  "flex size-16 shrink-0 items-center justify-center gap-3 rounded-full text-xl font-semibold lg:mt-6 lg:h-14 lg:w-full";
