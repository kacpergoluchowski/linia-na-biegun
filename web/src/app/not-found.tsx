import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = {
  title: "Nie ma takiej strony",
};

export default function NotFound() {
  return (
    <Scene>
      <PageHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-serif text-4xl font-semibold lg:text-6xl">
          Elfy zgubiły tę stronę
        </h1>
        <p className="max-w-md text-cream/85 lg:text-xl">
          Pod tym adresem nic nie ma. Wróć na start i zadzwoń na Biegun.
        </p>
        <Link
          href="/"
          className="mt-4 flex min-h-14 items-center rounded-full bg-santa px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          Strona główna
        </Link>
      </main>
    </Scene>
  );
}
