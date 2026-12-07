import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import {
  DETAILS_MAX_LENGTH,
  MAX_AGE,
  MIN_AGE,
  NAME_MAX_LENGTH,
} from "@/lib/child";
import { saveChild } from "./actions";

export const metadata: Metadata = {
  title: "Opowiedz nam o dziecku",
};

const AGES = Array.from(
  { length: MAX_AGE - MIN_AGE + 1 },
  (_, i) => i + MIN_AGE,
);

// A Map, not an object: ?blad=__proto__ must not reach Object.prototype.
const ERROR_MESSAGES = new Map([
  ["limit", "Elfy nie nadążają z notowaniem. Spróbuj ponownie za kilka minut."],
  ["dane", "Coś się nie zgadza w formularzu. Sprawdź pola i spróbuj ponownie."],
]);

const fieldClasses =
  "bg-night/60 border-cream/25 placeholder:text-cream/45 focus-visible:border-gold focus-visible:outline-gold w-full rounded-xl border px-4 py-2.5 text-base focus-visible:outline-2 lg:py-2 focus-visible:outline-offset-0";

const labelClasses = "mb-1.5 block font-semibold";

export default function ChildFormPage({
  searchParams,
}: {
  searchParams: Promise<{ blad?: string }>;
}) {
  return (
    <PageTransition>
      <PageHeader
        action={{
          href: "/",
          label: "Wróć",
          side: "left",
          icon: (
            <span aria-hidden="true" className="text-2xl lg:text-lg">
              ←
            </span>
          ),
        }}
      />

      <main className="flex flex-1 items-start justify-center px-4 py-6 lg:items-center lg:py-2">
        <form
          action={saveChild}
          className="w-full max-w-xl rounded-3xl border border-cream/15 bg-night/70 p-6 shadow-2xl backdrop-blur-md lg:px-10 lg:py-7"
        >
          <h1 className="text-center font-serif text-3xl font-semibold lg:text-4xl">
            Opowiedz nam o&nbsp;dziecku
          </h1>
          <p className="mt-2 text-center text-cream/80">
            Mikołaj i elfy wykorzystają to w rozmowie. Wystarczy kilka słów.
          </p>

          <Suspense>
            <FormError searchParams={searchParams} />
          </Suspense>

          <div className="mt-6 flex flex-col gap-4">
            <div className="grid grid-cols-[1fr_7rem] gap-4">
              <div>
                <label htmlFor="name" className={labelClasses}>
                  Imię dziecka
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  maxLength={NAME_MAX_LENGTH}
                  autoComplete="off"
                  placeholder="np. Zosia"
                  className={fieldClasses}
                />
              </div>
              <div>
                <label htmlFor="age" className={labelClasses}>
                  Wiek
                </label>
                <select
                  id="age"
                  name="age"
                  required
                  defaultValue=""
                  className={fieldClasses}
                >
                  <option value="" disabled>
                    –
                  </option>
                  {AGES.map((age) => (
                    <option key={age} value={age}>
                      {age}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset>
              <legend className={labelClasses}>Kto będzie rozmawiać?</legend>
              <div className="grid grid-cols-2 gap-3">
                <GenderOption value="boy" label="Chłopiec" />
                <GenderOption value="girl" label="Dziewczynka" />
              </div>
            </fieldset>

            <OptionalField
              name="achievements"
              label="Co się udało w tym roku?"
              placeholder="np. nauczyła się jeździć na rowerze bez kółek"
            />
            <OptionalField
              name="favorites"
              label="Ulubiona rzecz, zwierzak albo przyjaciel"
              placeholder="np. pies Burek, dinozaury"
            />
            <OptionalField
              name="wish"
              label="O czym marzy na święta?"
              placeholder="np. zestaw klocków z kosmosem"
            />

            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                name="consent"
                required
                className="mt-0.5 size-5 shrink-0 accent-gold"
              />
              Jestem rodzicem lub opiekunem i zgadzam się na rozmowę dziecka z
              postacią AI.
            </label>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              className="flex min-h-14 w-full items-center justify-center rounded-full bg-santa px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
            >
              Gotowe, do telefonu!
            </button>
            <p className="mt-3 text-center text-xs text-cream/70 lg:text-sm">
              Dane służą tylko do rozmowy i nie są zapisywane na stałe.
            </p>
          </div>
        </form>
      </main>
    </PageTransition>
  );
}

async function FormError({
  searchParams,
}: {
  searchParams: Promise<{ blad?: string }>;
}) {
  const { blad } = await searchParams;
  const message = blad ? ERROR_MESSAGES.get(blad) : undefined;
  if (!message) return null;

  return (
    <p
      role="alert"
      className="mt-5 rounded-xl border border-santa/60 bg-santa/20 px-4 py-3 text-sm"
    >
      {message}
    </p>
  );
}

function GenderOption({ value, label }: { value: string; label: string }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-cream/25 bg-night/60 text-base font-semibold has-checked:border-2 has-checked:border-gold has-focus-visible:outline-2 has-focus-visible:outline-gold">
      <input
        type="radio"
        name="gender"
        value={value}
        required
        className="sr-only"
      />
      {label}
    </label>
  );
}

function OptionalField({
  name,
  label,
  placeholder,
}: {
  name: string;
  label: string;
  placeholder: string;
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClasses}>
        {label} <span className="font-normal text-cream/60">(opcjonalnie)</span>
      </label>
      <input
        id={name}
        name={name}
        maxLength={DETAILS_MAX_LENGTH}
        autoComplete="off"
        placeholder={placeholder}
        className={fieldClasses}
      />
    </div>
  );
}
