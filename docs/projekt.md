# Linia na Biegun

Darmowa aplikacja webowa, w której dziecko dzwoni na wideorozmowę (w stylu FaceTime) do Świętego Mikołaja, Elfa albo Pani Mikołajowej. Postacie to fotorealistyczne awatary AI rozmawiające po polsku w czasie rzeczywistym. Rodzic w 2 minuty przygotowuje rozmowę, dziecko samo wybiera, do kogo dzwoni.

Cel: działająca wersja przed świętami 2026.

---

## Kluczowe decyzje

- **W 100% za darmo.** Bez płatności, bez kont, bez logowania.
- **Bez limitu rozmów dla użytkownika.** Brak dziennego limitu na postać.
- **Bezpieczniki po stronie serwera (niewidoczne dla użytkownika):**
  - globalny dzienny budżet minut (po przekroczeniu: komunikat w klimacie, np. „Mikołaj ma dziś pełny grafik, wróć jutro”),
  - wyłącznik awaryjny (flaga, która od razu zamyka nowe rozmowy),
  - twardy maksymalny czas rozmowy egzekwowany przez agenta,
  - rate limiting po IP i Cloudflare Turnstile na formularzu,
  - kolejka przy limicie równoczesnych sesji.
- **Fotorealistyczne postacie** (nie bajkowe). Wszystkie postacie są oryginalne: nie mogą przypominać prawdziwych osób, aktorów ani postaci z filmów i reklam (np. styl Coca-Coli). Nie używamy postaci chronionych, np. renifera Rudolfa.
- **Na start MVP z samym Mikołajem**, potem Elf i Pani Mikołajowa (każda postać to tylko inna konfiguracja: awatar, głos, prompt).

---

## Flow aplikacji

1. **Strona startowa** → przycisk „Zaczynamy”
2. **Formularz o dziecku** → „Gotowe, do telefonu!”
3. **Książka telefoniczna** (trzy kontakty) → „Zadzwoń”
4. **Łączenie** (sygnał, zdjęcie postaci, „Dzwonię do Mikołaja…”)
5. **Rozmowa** (wideo z postacią, postać odzywa się pierwsza i zwraca się do dziecka po imieniu)
6. **Pożegnanie**: postać sama kończy rozmowę w swoim stylu → „Połączenie zakończone”
7. Powrót do książki telefonicznej

---

## Ekrany i makiety

Makiety leżą w `design/`, w wersjach desktop i mobile. To kierunek wizualny, a nie piksel w piksel. Poniższe poprawki robimy w kodzie.

### Wspólne dla wszystkich ekranów
- Tło: nocne niebo w granacie z subtelnym śniegiem, na dole rozmyta fotorealistyczna wioska z ciepłymi światłami w oknach. Robimy je jako jedną grafikę przyklejoną do dołu, a cały interfejs jest w HTML.
- Logo: złota gwiazdka i napis „Linia na Biegun”.
- Stopka: „Rozmowy nie są nagrywane · Prywatność · Kontakt” (na każdym ekranie poza rozmową).
- Na mobile `min-h-dvh` zamiast `vh`, a przy dolnych przyciskach `env(safe-area-inset-bottom)`.
- Gdy obok logo jest ikona (strzałka, ołówek), logo centrujemy względem ekranu, a ikonę pozycjonujemy absolutnie.

### 01 Start (`01-start-desktop.png`, `01-start-mobile.png`)
- Nagłówek „Zadzwoń do Mikołaja”, jedno zdanie, przycisk „Zaczynamy”, pod nim „Za darmo · bez zakładania konta”.
- Desktop: blok tekstu wyśrodkowany w pionie względem ekranu i telefonu, wszystko wyrównane do lewej.
- Mobile: zamiast ramki telefonu karta z kadrem rozmowy. Kartę centrujemy, a awatary Elfa i Pani Mikołajowej pozycjonujemy absolutnie przy jej prawej krawędzi.

### 02 Formularz (`02-formularz-desktop.png`, `02-formularz-mobile.png`)
- Pola: imię dziecka*, wiek*, chłopiec/dziewczynka* (potrzebne do poprawnej polskiej odmiany: „byłeś/byłaś”), co się udało w tym roku, ulubiona rzecz/zwierzak/przyjaciel, o czym marzy na święta (ostatnie trzy opcjonalne).
- Checkbox: „Jestem rodzicem lub opiekunem i zgadzam się na rozmowę dziecka z postacią AI.”
- Przycisk: „Gotowe, do telefonu!”, pod nim „Dane służą tylko do rozmowy i nie są zapisywane na stałe.”
- Etykiety neutralne płciowo, np. „Co się udało w tym roku?” (na makiecie desktop jest jeszcze „Co mu się…”).
- Desktop: więcej odstępu między logo a kartą.
- Mobile: przycisk `sticky bottom-0`, gdy formularz przewija się.
- Opcjonalnie: pola opcjonalne zwinięte pod „+ dodaj więcej szczegółów”.

### 03 Książka telefoniczna (`03-ksiazka-telefoniczna-desktop.png`, `03-ksiazka-telefoniczna-mobile.png`)
- Nagłówek „Do kogo dzwonimy, Zosiu?” (wołacz imienia, odmieniany raz przy wysyłce formularza, np. przez LLM; w razie wątpliwości bez imienia).
- Desktop: trzy karty w równych kolumnach (grid). Mobile: lista poziomych kart z zieloną słuchawką po prawej.
- Opisy postaci:
  - Mikołaj: „Porozmawia o tym, co ci się udało, i o marzeniach” (na mobile „Pogada…”, na makiecie jest literówka „Pogda”)
  - Elf: „Zagadki i tajemnice z warsztatu”
  - Pani Mikołajowa: „Bajka na dobranoc i przepis na pierniki”
- Brak linijki o limicie rozmów (nie ma limitu).
- Stany kontaktu do zrobienia w kodzie: dostępny, rozmawia (kolejka), niedostępny (wyczerpany budżet dzienny).
- Link lub ikona „Zmień dane dziecka” wraca do formularza.

### 04 Rozmowa (`04-rozmowa-desktop.png`, `04-rozmowa-mobile.png`)
- Desktop: duże okno wideo na tle nieba i wioski, `max-width` żeby stream nie był rozpikselowany.
- Mobile: wideo na cały ekran, `object-fit: cover` kadrowane na twarz.
- Pigułka u góry: „Święty Mikołaj · Biegun Północny”. Podgląd własnej kamery w rogu.
- Przyciski: mikrofon, kamera, rozłączenie (czerwony).
- Status zmieniający się w zależności od stanu: „Mikołaj słucha. Mów śmiało!” / „Mikołaj mówi…”.
- Przyciemnienie (gradient) pod kontrolkami i pod pigułką dla czytelności.
- Bez licznika czasu i transkrypcji.
- Twarz postaci ma być ta sama wszędzie (portrety w książce telefonicznej robimy jako kadry z tego samego awatara).

### Ekrany bez makiet (do zrobienia w tym samym stylu)
- **Łączenie:** zdjęcie postaci, pulsujący okrąg, „Dzwonię do Mikołaja…”, przycisk anulowania.
- **Połączenie zakończone:** krótki komunikat i powrót do książki telefonicznej.
- **Brak miejsc / kolejka / budżet wyczerpany:** komunikaty w klimacie Bieguna.
- **Brak dostępu do mikrofonu lub kamery:** prosta instrukcja dla rodzica.

---

## Styl wizualny

- Kolory:
  - granat (tło): `#0F1B3D`
  - kremowa biel (teksty): `#FFF8EC`
  - czerwień (główne CTA): `#B3261E`
  - czerwień rozłączenia: `#D93025`
  - zieleń (dzwonienie): `#2E9E4F`
  - złoto (akcenty): `#E8B84A`
- Fonty: Fraunces (nagłówki, imiona postaci), Inter albo Nunito (reszta).
- Karty: ciemnogranatowe, półprzezroczyste, z rozmyciem tła (frosted glass), cienką jasną obwódką i dużymi zaokrągleniami.
- Interfejs płaski i czysty, fotorealistyczne są tylko tło i postacie. Bez emoji w UI, zorzy polarnej i ozdobników.

---

## Postacie

Każda postać = awatar + głos + prompt z osobowością + pierwsza kwestia. Wszystkie dostają te same dane z formularza.

| Postać | Rola w rozmowie | Wygląd |
|---|---|---|
| Święty Mikołaj | Główna, uroczysta rozmowa: pochwały za konkretne osiągnięcia, marzenia, czy dziecko było grzeczne | Mężczyzna ok. 70 lat, gęsta biała broda, okulary w złotych oprawkach, czerwony aksamitny strój z futrem, warsztat z kominkiem |
| Elf | Energiczny, zabawny: zagadki, wycieczka po warsztacie, „plotki” o Mikołaju. Dobry dla nieśmiałych dzieci | Młody mężczyzna 20–25 lat, czapka i strój elfa, subtelnie spiczaste uszy, warsztat z zabawkami |
| Pani Mikołajowa | Ciepła i spokojna: krótka bajka na dobranoc, pieczenie pierników | Kobieta ok. 70 lat, siwe włosy w koku, okulary, czerwona sukienka z kołnierzykiem i fartuszek, kuchnia z piernikami |

### Zasady rozmowy (wspólne dla wszystkich postaci)
- Postać prowadzi rozmowę i odzywa się pierwsza, zwracając się do dziecka po imieniu i nawiązując do danych z formularza.
- Poprawna odmiana według płci dziecka.
- **Nigdy nie obiecuje konkretnych prezentów.**
- Nie pyta o adres, nazwisko, szkołę ani inne dane.
- Łagodnie wraca do tematu, gdy rozmowa schodzi na dziwne lub niestosowne tematy. Na smutne tematy reaguje ciepło i nie drąży.
- Na pytanie „czy jesteś prawdziwy?” odpowiada ciepło i w roli, bez kłamstw, które mogłyby zaszkodzić.
- Krótkie wypowiedzi, proste słowa dostosowane do wieku.
- Sama kończy rozmowę w swoim stylu przed limitem czasu.

---

## Stack

- **Web (`web/`):** Next.js 16 (App Router) + React 19, TypeScript `strict`, Tailwind CSS 4, pnpm. Fonty Fraunces i Inter przez `next/font`. Bez biblioteki UI, globalnego store'a, ORM, auth i analityki.
- **Biblioteki web:** `livekit-client`, `@livekit/components-react`, `livekit-server-sdk`, `zod`, `@upstash/redis`, `@upstash/ratelimit`. Dev: ESLint, Prettier, Vitest.
- **Struktura web:** `src/app/(scena)/` (wspólne tło i stopka: `/`, `formularz`, `kontakty`, `prywatnosc`), `src/app/rozmowa/[postac]` (ekran rozmowy i Server Action `startCall`), `src/components/`, `src/lib/`, `public/`.
- **Formularz:** Server Action `formularz/actions.ts` (bez osobnego endpointu): rate limit po IP, walidacja `zod` (`lib/child.ts`, jeden schemat dla formularza i serwera), zapis w Redisie z TTL 24 h, cookie `lnb_session` (`httpOnly`, `SameSite=Lax`, `Secure` na produkcji), przekierowanie do `/kontakty`.
- **Postacie po stronie web:** `lib/characters.ts`. Identyfikatory (`mikolaj`, `elf`, `pani-mikolajowa`) muszą się zgadzać z `SUPPORTED_CHARACTERS` w agencie. Flaga `callable` decyduje, kto już odbiera (na razie tylko Mikołaj, reszta: „Wkrótce dostępny/dostępna”).
- **Książka telefoniczna** zwraca się do dziecka w mianowniku („Zosia, do kogo dzwonimy?”), więc imion nie trzeba odmieniać. Bez sesji przekierowuje do formularza.
- **Realtime:** LiveKit Cloud + LiveKit Agents (Python).
- **STT:** Deepgram albo ElevenLabs Scribe (do przetestowania na mowie dzieci po polsku).
- **LLM:** szybki model tekstowy (np. Claude Haiku albo mały model OpenAI). Alternatywa do porównania: OpenAI Realtime (speech-to-speech), ale bez własnego głosu.
- **TTS:** ElevenLabs, z osobnym, zaprojektowanym (Voice Design) głosem dla każdej postaci. Mikołaj: wyraźnie starszy pan, mówi wolno (`ELEVEN_SPEED` ok. 0.85). Domyślne głosy ElevenLabs wygasają 31.12.2026, więc docelowo tylko własne głosy z Voice Design.
- **Wykrywanie końca wypowiedzi:** turn detector od LiveKit (dzieci robią długie pauzy).
- **Awatar:** **Anam** (wybrany 7.12.2026 po teście: wyraźnie lepszy ruch ust i jakość niż Simli). Awatar „św. Mikołaj” stworzony ze zdjęcia `design/mikolaj-avatar.png`, kadr poziomy. Dostawcę zmienia `AVATAR_PROVIDER` w `.env` (anam | liveavatar | simli | none). Do rozważenia: osobny awatar w wersji pionowej na telefony, model `cara-4.1-express` dla mniejszego opóźnienia, HeyGen LiveAvatar jako alternatywa do porównania.
- **Dane sesji i liczniki:** Redis z TTL (Upstash).
- **Start rozmowy:** Server Action `startCall` (`rozmowa/[postac]/actions.ts`), kolejno: czy postać odbiera, rate limit po IP (6 rozmów / 10 min), sesja, wyłącznik i budżet (`lib/call-budget.ts`). Potem `lib/livekit.ts` tworzy losowy pokój, wzywa agenta po nazwie `linia-na-biegun` z danymi w metadanych (serwer → serwer) i zwraca przeglądarce tylko token do tego pokoju (10 min na dołączenie, wolno nadawać wyłącznie mikrofon).
- **Budżet dzienny:** `CALL_DAILY_MINUTES` (na start 60). Każda rozmowa rezerwuje z góry pełne 5 minut (`CALL_MAX_SECONDS`), więc budżetu nie da się przekroczyć. Licznik zeruje się o północy czasu polskiego.
- **Wyłącznik awaryjny:** w konsoli Upstash `SET calls:off 1` od razu blokuje nowe rozmowy, `DEL calls:off` je włącza. Bez redeployu.
- **Ekran rozmowy:** serwer prerenderuje ekran „Dzwonię do…”, LiveKit działa tylko w przeglądarce i tylko na tej trasie. Stany: dzwonienie → rozmowa → koniec albo błąd (brak mikrofonu, zerwane połączenie, nikt nie odbiera po 25 s, linia zajęta, pełny grafik, wyłącznik). Kamera dziecka to tylko lokalny podgląd, nigdy nie jest wysyłana. Wyjście ze strony rozłącza; powrót na stronę (także przez ukryte strony React `<Activity>` w Next 16) dzwoni od nowa.
- **Agent** czeka na dziecko najwyżej 30 s i dopiero wtedy uruchamia awatar. Gdy dziecko się rozłączy albo minie limit, pokój jest usuwany razem z awatarem.
- **Przebieg rozmowy w agencie:** gdy dziecko się żegna („pa pa”), model wywołuje narzędzie `end_call` (`EndCallTool` z LiveKit), Mikołaj się żegna i rozmowa się kończy. Po 12 s ciszy Mikołaj zagaduje, a po kolejnych 12 s żegna się i kończy. Przerwanie wymaga co najmniej 0,8 s mowy i jednego rozpoznanego słowa; po fałszywym przerwaniu Mikołaj kończy zdanie.
- **Dźwięk i wskaźnik na ekranie rozmowy:** podczas łączenia gra własny, syntetyzowany sygnał (`public/sounds/ringing.mp3`, gra po kliknięciu „Zadzwoń”; przy wejściu prosto z adresu przeglądarka może go zablokować). Złota obwódka wokół przycisku mikrofonu pokazuje, że dziecko jest słyszane (głośność liczona lokalnie).
- **CSP** w `next.config.ts`: tylko własna domena plus `*.livekit.cloud` (Turnstile dojdzie razem z widżetem).
- **Ochrona:** Cloudflare Turnstile, rate limiting.
- **Deploy:** strona na Vercelu (`fra1`, z GitHuba), agent na LiveKit Cloud (`eu-central`, `lk agent create/deploy`). Instrukcja krok po kroku: `docs/deploy.md`.

Pierwszy krok techniczny: szybkie demo samego pipeline'u i pomiar latencji end-to-end po polsku (cel: poniżej 1 s do pierwszego dźwięku postaci).

---

## Dane dziecka i prywatność

1. Formularz → backend zapisuje dane w Redisie pod losowym ID sesji, **TTL 24h**.
2. Backend ustawia cookie `httpOnly` wyłącznie z ID sesji. W przeglądarce nie ma danych dziecka.
3. „Zadzwoń” → backend odczytuje sesję, sprawdza bezpieczniki i wzywa agenta przez API LiveKit z danymi dziecka w metadanych wezwania. Przeglądarka dostaje tylko token do pokoju, bez danych dziecka.
4. Agent jeszcze raz przycina i czyści dane, a w prompcie oddziela je od instrukcji jako informacje od rodzica, nie polecenia.
5. Po 24h dane same znikają.

- Bez nagrywania rozmów i bez zapisywania transkrypcji. U dostawców sprawdzić opcje zero data retention.
- Cookie z ID sesji jest niezbędne do działania, więc nie potrzeba banera cookies (dopóki nie ma analityki ani reklam).
- Potrzebna krótka polityka prywatności: co zbieramy, po co, jak długo i których dostawców używamy (LLM, TTS, awatar, LiveKit).
- Zgoda rodzica w formularzu.
- Przed szerszym udostępnieniem warto, żeby politykę prywatności przejrzał prawnik.

---

## Koszty (szacunki z grudnia 2026, do zweryfikowania w aktualnych cennikach)

- Własny pipeline (LiveKit + STT + LLM + ElevenLabs + Simli): ok. $0.07–0.15 za minutę rozmowy.
- Tavus (wszystko w jednym): ok. $0.26–0.35 za minutę.
- Darmowe progi na start: LiveKit Build (1000 minut agenta/mies., max 5 równoczesnych sesji), Simli (50 min/mies.).
- Darmowa aplikacja oznacza, że cały koszt jest po naszej stronie, dlatego globalny dzienny budżet minut jest obowiązkowy.
- Opcjonalnie później: przycisk „Postaw Mikołajowi kakao” (dobrowolne wsparcie).

---

## Do zrobienia później / pomysły

- Spersonalizowany list od Mikołaja lub „Certyfikat Grzecznego Dziecka” w PDF.
- Kolejne postacie (np. własny, oryginalny renifer).
- Reakcje postaci na to, co widzi w kamerze.
- Wersja anglojęzyczna.
