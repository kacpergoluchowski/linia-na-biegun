// Single source of truth for the characters on the web side.
// The ids are sent to the agent with each call, so they must stay stable
// and match SUPPORTED_CHARACTERS in agent/src/agent.py.
export const characters = [
  {
    id: "mikolaj",
    name: "Święty Mikołaj",
    shortName: "Mikołaj",
    nameGenitive: "Mikołaja",
    description: "Porozmawia o tym, co ci się udało, i o marzeniach.",
    callable: true,
    status: "Dostępny",
    portrait: "/images/santa.webp",
  },
  {
    id: "elf",
    name: "Elf",
    shortName: "Elf",
    nameGenitive: "Elfa",
    description: "Zagadki i tajemnice z warsztatu.",
    callable: false,
    status: "Wkrótce dostępny",
    portrait: "/images/elf.webp",
  },
  {
    id: "pani-mikolajowa",
    name: "Pani Mikołajowa",
    shortName: "Pani Mikołajowa",
    nameGenitive: "Pani Mikołajowej",
    description: "Bajka na dobranoc i przepis na pierniki.",
    callable: false,
    status: "Wkrótce dostępna",
    portrait: "/images/mrs-claus.webp",
  },
] as const;

export type Character = (typeof characters)[number];

export function findCallableCharacter(id: string): Character | undefined {
  return characters.find(
    (character) => character.id === id && character.callable,
  );
}
