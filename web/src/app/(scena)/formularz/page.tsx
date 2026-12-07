import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Opowiedz nam o dziecku · Linia na Biegun",
};

// Kept short on purpose: everything here ends up in the character's prompt.
const NAME_MAX_LENGTH = 30;
const DETAILS_MAX_LENGTH = 120;
const AGES = Array.from({ length: 11 }, (_, i) => i + 2);

const fieldClasses =
  "bg-night/60 border-cream/25 placeholder:text-cream/45 focus-visible:border-gold focus-visible:outline-gold w-full rounded-xl border px-4 py-2.5 text-base focus-visible:outline-2 lg:py-2 focus-visible:outline-offset-0";

const labelClasses = "mb-1.5 block font-semibold";

export default function ChildFormPage() {
  return (
    <PageTransition>
      <header className="relative flex items-center justify-center px-6 pt-6 lg:justify-between lg:px-16 lg:pt-6">
        <Logo />
        <Link
          href="/"
          transitionTypes={["nav-back"]}
          className="text-cream/80 hover:text-cream absolute left-4 flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full lg:static lg:min-w-0"
        >
          <span aria-hidden="true" className="text-2xl lg:text-lg">
            ←
          </span>
          <span className="sr-only lg:not-sr-only">Wróć</span>
        </Link>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-6 lg:items-center lg:py-2">
        <form
          method="post"
          className="bg-night/70 border-cream/15 w-full max-w-xl rounded-3xl border p-6 shadow-2xl backdrop-blur-md lg:px-10 lg:py-7"
        >
          <h1 className="text-center font-serif text-3xl font-semibold lg:text-4xl">
            Opowiedz nam o&nbsp;dziecku
          </h1>
          <p className="text-cream/80 mt-2 text-center">
            Mikołaj i elfy wykorzystają to w rozmowie. Wystarczy kilka słów.
          </p>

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
                className="accent-gold mt-0.5 size-5 shrink-0"
              />
              Jestem rodzicem lub opiekunem i zgadzam się na rozmowę dziecka z
              postacią AI.
            </label>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              className="bg-santa focus-visible:outline-cream flex min-h-14 w-full items-center justify-center rounded-full px-8 text-xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Gotowe, do telefonu!
            </button>
            <p className="text-cream/70 mt-3 text-center text-xs lg:text-sm">
              Dane służą tylko do rozmowy i nie są zapisywane na stałe.
            </p>
          </div>
        </form>
      </main>
    </PageTransition>
  );
}

function GenderOption({ value, label }: { value: string; label: string }) {
  return (
    <label className="border-cream/25 bg-night/60 has-checked:border-gold has-focus-visible:outline-gold flex min-h-12 cursor-pointer items-center justify-center rounded-xl border text-base font-semibold has-checked:border-2 has-focus-visible:outline-2">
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
        {label} <span className="text-cream/60 font-normal">(opcjonalnie)</span>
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
