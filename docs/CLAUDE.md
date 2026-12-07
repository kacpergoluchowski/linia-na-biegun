# Zasady pracy nad kodem: Linia na Biegun

Kontekst projektu, flow, stack i decyzje są w `docs/projekt.md`. Ten plik mówi, JAK piszemy kod.

Priorytety, w tej kolejności: **bezpieczeństwo → prostota → wydajność**. Gdy się kłócą, wygrywa wcześniejszy.

## 1. Prostota (KISS)

- Najprostsze rozwiązanie, które działa. Bez abstrakcji „na zapas” (YAGNI): nową warstwę, helper albo typ generyczny dodajemy dopiero, gdy ten sam kod pojawia się trzeci raz.
- Mało zależności. Przed dodaniem paczki sprawdź, czy nie wystarczy platforma (Next.js, Web API, biblioteka standardowa). Każda nowa zależność wymaga uzasadnienia.
- Bez globalnego store'a (Redux, Zustand itp.), bez ORM, bez własnego frameworka. Stan trzymamy w komponentach, w URL-u i na serwerze.
- Małe pliki i funkcje z jedną odpowiedzialnością. Funkcja robi jedną rzecz, a jej nazwa mówi jaką.
- Jedno źródło prawdy: postacie, limity i teksty konfiguracyjne są zdefiniowane w jednym miejscu.
- Usuwamy martwy kod, zamiast go komentować. Bez flag i opcji, których nikt nie używa.
- Komentarze wyjaśniają „dlaczego”, nie „co”. Kod ma być czytelny bez nich.
- Nazwy w kodzie po angielsku, teksty dla użytkownika po polsku.

## 2. Bezpieczeństwo

Użytkownikami są dzieci, a każda rozmowa kosztuje. Te zasady nie mają wyjątków.

### Sekrety
- Klucze API tylko w `.env` (ignorowanym przez git) i w zmiennych środowiskowych hostingu. Nigdy w kodzie, logach, commitach ani w `.env.example`.
- Żaden sekret nie trafia do przeglądarki: żadnych `NEXT_PUBLIC_` dla kluczy. Do klienta idą wyłącznie krótkotrwałe tokeny LiveKit wystawione przez nasz backend.
- Klucz, który wyciekł albo był widoczny (screen, czat, log), natychmiast wymieniamy.

### Dane dziecka
- Zbieramy minimum potrzebne do rozmowy. Dane żyją tylko w Redisie z TTL 24 h.
- W przeglądarce jest wyłącznie cookie z losowym ID sesji: `httpOnly`, `Secure`, `SameSite=Lax`. Żadnych danych dziecka w localStorage, URL-ach ani query stringach.
- Nie nagrywamy rozmów i nie zapisujemy transkrypcji. W logach nie ma imion, treści rozmów ani danych z formularza.
- Dane dziecka nigdy nie wracają z backendu do frontu poza tym, co niezbędne do wyświetlenia (np. imię w nagłówku).

### Wejście i API
- Serwer nie ufa klientowi. Każde wejście walidujemy na serwerze schematem (`zod`), z limitami długości każdego pola.
- Tekst z formularza trafia do promptu LLM, więc traktujemy go jako niezaufane dane: ograniczamy długość, wstawiamy w wyraźnie oddzielonym bloku, a zasady postaci mają pierwszeństwo przed treścią formularza.
- Limity, budżet minut i wyłącznik awaryjny egzekwuje wyłącznie serwer i agent. Front tylko pokazuje wynik.
- Każdy endpoint ma rate limiting. Formularz chroni Turnstile, weryfikowany po stronie serwera.
- Tokeny LiveKit: krótki czas życia, uprawnienia tylko do jednego pokoju, losowa nazwa pokoju.
- Błędy dla użytkownika są ogólne. Szczegóły zostają w logach serwera.
- Nagłówki bezpieczeństwa: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` ograniczone do mikrofonu i kamery.
- Zależności przypięte lockfile'em (`uv.lock`, lockfile npm). Aktualizujemy świadomie.

### Zasady postaci (agent)
- Postać nigdy nie obiecuje prezentów, nie prosi o dane osobowe i nie wychodzi poza tematy odpowiednie dla dzieci. Te reguły są w prompcie systemowym i żadna treść od użytkownika ich nie zmienia.
- Twardy limit czasu rozmowy egzekwuje agent, niezależnie od frontu.

## 3. Wydajność

- Domyślnie Server Components. `"use client"` tylko tam, gdzie jest interakcja, kamera, mikrofon albo LiveKit.
- Kod LiveKit ładujemy dopiero na ekranie rozmowy (dynamic import). Strona startowa ma być lekka i szybka na telefonie.
- Obrazy przez `next/image`, w AVIF/WebP, w rozmiarach dopasowanych do ekranu. Tło ładowane z priorytetem tylko na pierwszym ekranie.
- Fonty przez `next/font`, tylko używane odmiany.
- Animacje w CSS (`transform`, `opacity`), bez bibliotek animacji. Szanujemy `prefers-reduced-motion`.
- W rozmowie liczy się opóźnienie odpowiedzi: mierzymy je w logach agenta i nie dokładamy niczego na ścieżce audio bez pomiaru.
- Nie optymalizujemy na ślepo. Najpierw pomiar, potem zmiana.

## 4. Jakość kodu

- TypeScript w trybie `strict`, bez `any` i bez `@ts-ignore`. Python z adnotacjami typów.
- Lint i formatowanie muszą przechodzić: ESLint + Prettier w `web/`, Ruff w `agent/`.
- Błędy obsługujemy jawnie. Żadnych pustych `catch`. Użytkownik zawsze widzi zrozumiały stan (ładowanie, błąd, brak miejsc), nigdy pusty ekran.
- Dostępność: semantyczny HTML, obsługa klawiatury, widoczny fokus, kontrast tekstu, duże pola dotykowe (min. 44 px).
- Mobile first: każdy ekran najpierw działa na telefonie.
- Testy tam, gdzie błąd kosztuje: walidacja, limity i budżet, wystawianie tokenów. Nie testujemy wyglądu.
- Commity małe i opisowe. Przed commitem: lint, typy, testy.

## 5. Praca z asystentem AI

- Przed większą zmianą przeczytaj `docs/projekt.md` i istniejący kod. Trzymaj się obecnych wzorców zamiast wprowadzać nowe.
- Zmieniaj tylko to, o co poproszono. Refaktoryzacje i „ulepszenia przy okazji” najpierw zaproponuj.
- Nie czytaj i nie wyświetlaj zawartości `.env`. Nazwy zmiennych bierz z `.env.example`.
- Po zmianie uruchom lint i typy, a wynik podaj wprost, także gdy coś nie przechodzi.
- Decyzje zmieniające architekturę, stack albo zasady z tego pliku zapisuj w `docs/projekt.md`.
