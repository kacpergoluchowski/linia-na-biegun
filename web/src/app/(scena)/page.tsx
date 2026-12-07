import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { PhoneIcon } from "@/components/PhoneIcon";
import { characters } from "@/lib/characters";

export default function HomePage() {
  return (
    <PageTransition>
      <PageHeader />

      <main className="mx-auto grid w-full max-w-[90rem] flex-1 content-center justify-items-center gap-x-16 gap-y-5 px-6 py-3 lg:grid-cols-[1fr_auto] lg:justify-items-start lg:gap-y-8 lg:px-16 lg:py-8">
        <div className="text-center lg:self-end lg:text-left">
          <h1 className="font-serif text-5xl leading-[1.05] font-semibold lg:text-7xl xl:text-8xl">
            Zadzwoń do Mikołaja
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-cream/85 lg:mx-0 lg:mt-6 lg:max-w-2xl">
            Prawdziwa rozmowa wideo z Mikołajem, Elfem albo Panią Mikołajową.
          </p>
        </div>

        <CallPreview />

        <div className="flex w-full flex-col items-center gap-3 lg:col-start-1 lg:row-start-2 lg:items-start lg:self-start">
          <Link
            href="/formularz"
            transitionTypes={["nav-forward"]}
            className="flex min-h-16 w-full items-center justify-center rounded-full bg-santa px-12 text-2xl font-semibold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream lg:w-auto lg:px-16"
          >
            Zaczynamy
          </Link>
          <p className="text-sm text-cream/85 lg:text-lg">
            Za darmo · bez zakładania konta
          </p>
        </div>
      </main>
    </PageTransition>
  );
}

const otherContacts = characters.filter(({ id }) => id !== "mikolaj");

// Mobile shows a call card, desktop a 3D phone. Both stay lazy so that
// only the visible one is downloaded.
function CallPreview() {
  return (
    <div className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center lg:pr-16 xl:pr-28">
      <div className="relative aspect-[600/920] h-[min(22rem,42dvh)] overflow-hidden rounded-[2rem] border-2 border-cream/90 shadow-2xl lg:hidden">
        <Image
          src="/images/santa-card.webp"
          alt="Rozmowa wideo ze Świętym Mikołajem, który macha do kamery"
          fill
          sizes="240px"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-1/2 flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-call shadow-lg"
        >
          <PhoneIcon className="size-7 text-cream" />
        </span>
      </div>
      <Image
        src="/images/phone-santa.webp"
        alt="Telefon z rozmową wideo ze Świętym Mikołajem, który macha do kamery"
        width={760}
        height={1242}
        sizes="430px"
        className="hidden h-auto w-[min(430px,42vh)] drop-shadow-2xl lg:block"
      />
      <ul className="absolute top-[62%] right-0 flex translate-x-1/2 -translate-y-1/2 flex-col gap-3 lg:top-1/2 lg:translate-x-0 xl:gap-5">
        {otherContacts.map((contact) => (
          <li key={contact.id}>
            <Image
              src={contact.portrait}
              alt={contact.name}
              width={320}
              height={320}
              sizes="(min-width: 1280px) 144px, 96px"
              className="size-20 rounded-full border-2 border-cream shadow-xl lg:size-24 lg:border-4 xl:size-36"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
