"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PageHeader } from "@/components/PageHeader";

export default function SceneError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-serif text-4xl font-semibold lg:text-6xl">
          Śnieżyca na linii!
        </h1>
        <p className="max-w-md text-cream/85 lg:text-xl">
          Coś przerwało połączenie z Biegunem. Spróbuj ponownie za chwilę.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="min-h-14 rounded-full bg-santa px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
          >
            Spróbuj ponownie
          </button>
          <Link
            href="/"
            className="flex min-h-14 items-center px-4 text-cream/85 underline underline-offset-4 hover:text-cream"
          >
            Strona główna
          </Link>
        </div>
      </main>
    </>
  );
}
