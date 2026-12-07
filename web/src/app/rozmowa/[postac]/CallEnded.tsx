import Image from "next/image";
import Link from "next/link";
import type { Character } from "@/lib/characters";
import type { CallEnd } from "./use-call";

type Message = { title: string; text: string; canRetry: boolean };

function message(end: CallEnd, who: string): Message {
  switch (end) {
    case "ended":
      return {
        title: "Połączenie zakończone",
        text: "Dziękujemy za telefon na Biegun Północny!",
        canRetry: false,
      };
    case "mic":
      return {
        title: `${who} cię nie słyszy`,
        text: "Zezwól przeglądarce na mikrofon: kliknij ikonę obok adresu strony, wybierz „Zezwól” i zadzwoń jeszcze raz.",
        canRetry: true,
      };
    case "dropped":
      return {
        title: "Śnieżyca przerwała połączenie",
        text: "Sprawdź internet i zadzwoń jeszcze raz.",
        canRetry: true,
      };
    case "no-answer":
      return {
        title: "Nikt nie odbiera",
        text: `${who} chyba karmi renifery. Spróbuj za chwilę.`,
        canRetry: true,
      };
    case "busy":
      return {
        title: "Linia jest zajęta",
        text: "Było dużo telefonów naraz. Odczekaj kilka minut i zadzwoń ponownie.",
        canRetry: false,
      };
    case "budget":
      return {
        title: "Pełny grafik na dziś",
        text: `${who} ma już dziś zajęte wszystkie rozmowy. Zadzwoń jutro!`,
        canRetry: false,
      };
    case "off":
      return {
        title: "Linia chwilowo nie działa",
        text: "Elfy naprawiają telefon na Biegunie. Spróbuj trochę później.",
        canRetry: false,
      };
    case "unavailable":
      return {
        title: "Ten kontakt jeszcze nie odbiera",
        text: "Wybierz inny kontakt z książki telefonicznej.",
        canRetry: false,
      };
  }
}

export function CallEnded({
  character,
  end,
}: {
  character: Character;
  end: CallEnd;
}) {
  const { title, text, canRetry } = message(end, character.shortName);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
      <Image
        src={character.portrait}
        alt=""
        width={512}
        height={512}
        sizes="128px"
        className="size-32 rounded-full border-4 border-cream shadow-2xl"
      />
      <h1 className="mt-4 font-serif text-4xl font-semibold text-shadow-lg text-shadow-night lg:text-5xl">
        {title}
      </h1>
      <p className="max-w-md text-cream/90 text-shadow-md text-shadow-night lg:text-xl">
        {text}
      </p>

      <div className="mt-4 flex flex-col items-center gap-3">
        {canRetry && (
          // A fresh page load places a brand new call.
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex min-h-14 items-center rounded-full bg-call px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
          >
            Zadzwoń jeszcze raz
          </button>
        )}
        <Link
          href="/kontakty"
          className={
            canRetry
              ? "flex min-h-11 items-center px-4 text-cream/85 underline-offset-4 hover:text-cream hover:underline"
              : "flex min-h-14 items-center rounded-full bg-santa px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
          }
        >
          Wróć do kontaktów
        </Link>
      </div>
    </main>
  );
}
