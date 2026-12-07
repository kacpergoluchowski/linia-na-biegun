# Linia na Biegun: web

Aplikacja Next.js (frontend i backend). Zasady kodu: `../docs/CLAUDE.md`, opis projektu: `../docs/projekt.md`.

## Uruchomienie

```powershell
pnpm install
copy .env.example .env.local
pnpm dev
```

## Skrypty

- `pnpm dev`: serwer deweloperski
- `pnpm build`: build produkcyjny
- `pnpm lint`, `pnpm typecheck`, `pnpm format`, `pnpm test`

## Struktura

- `src/app/`: ekrany i endpointy (`formularz`, `kontakty`, `rozmowa/[postac]`, `prywatnosc`, `api/session`, `api/call`)
- `src/components/`: komponenty interfejsu
- `src/lib/`: kod serwerowy (Redis, sesja, LiveKit, limity, walidacja)
- `public/images/`: tło i portrety postaci
