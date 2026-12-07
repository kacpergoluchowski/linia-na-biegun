# Wdrożenie

Strona (`web/`) działa na Vercelu, agent (`agent/`) na LiveKit Cloud we Frankfurcie. Redis to Upstash (Frankfurt). Wszystko w UE.

```
przeglądarka ──> Vercel fra1 (Next.js) ──> Upstash (sesje, budżet, rate limit)
      │                  │
      │                  └─ wzywa agenta przez API LiveKit
      └──── WebRTC ────> LiveKit Cloud ──> agent eu-central ──> Deepgram, OpenAI, ElevenLabs, Anam
```

Sekrety nigdy nie trafiają do repo: lokalnie są w `agent/.env` i `web/.env.local`, na produkcji w ustawieniach Vercela i w sekretach LiveKit Cloud.

## 0. Przed pierwszym pushem: klucze poza historią gita

Commit `11e71d0` zawiera klucze w `agent/.env.example`. Zanim repo trafi na GitHuba, popraw go (w folderze głównym):

```powershell
git add agent/.env.example
git commit --amend --no-edit
```

Sprawdzenie, że w historii nie ma już kluczy (ma nic nie wypisać):

```powershell
git log -p | Select-String -Pattern "sk-proj-|LIVEKIT_API_SECRET=\w{20}"
```

Potem zwykły commit reszty zmian.

## 1. GitHub

1. Na github.com utwórz **prywatne** repo `linia-na-biegun`, bez README i bez .gitignore.
2. W folderze głównym:
   ```powershell
   git remote add origin https://github.com/<twoj-login>/linia-na-biegun.git
   git push -u origin master
   ```

## 2. Agent na LiveKit Cloud

1. Zainstaluj LiveKit CLI: `winget install LiveKit.LiveKitCLI` (nowy terminal po instalacji).
2. Połącz CLI z projektem:
   ```powershell
   lk cloud auth
   lk project set-default linia-na-biegun
   ```
3. W `agent/.env` zostaw tylko klucze agenta. Linie `UPSTASH_*` usuń, agent ich nie używa (a trafiłyby do sekretów). `LIVEKIT_*` CLI pomija samo, bo LiveKit Cloud wstrzykuje je automatycznie.
4. W folderze `agent`:
   ```powershell
   lk agent create --region eu-central --secrets-file .env
   ```
   CLI zbuduje obraz z `Dockerfile`, wgra sekrety i uruchomi agenta. Powstanie `livekit.toml` (ID agenta, bez sekretów): dodaj go do gita.
5. Sprawdzenie:
   ```powershell
   lk agent status
   lk agent logs
   ```

Kolejne wersje agenta: `lk agent deploy` (w folderze `agent`). Zmiana kluczy: `lk agent update-secrets --secrets-file .env`.

Uwaga: lokalny agent (`uv run src/agent.py dev`) rejestruje się w tym samym projekcie pod tą samą nazwą, więc może przejmować rozmowy z produkcji. Testując produkcję, wyłącz lokalnego agenta.

## 3. Strona na Vercelu

1. vercel.com → **Add New → Project** → zaimportuj repo z GitHuba.
2. **Root Directory:** `web`. Framework (Next.js) i pnpm Vercel wykryje sam.
3. **Environment Variables** (wartości z `web/.env.local`):
   - `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - `CALL_DAILY_MINUTES` = `60`
4. **Deploy.** Region funkcji (Frankfurt, `fra1`) ustawia `web/vercel.json`.

Każdy push na `master` wdraża stronę automatycznie. Agent wdraża się osobno (`lk agent deploy`).

## 4. Pierwszy test

Na telefonie i komputerze: formularz → kontakty → zadzwoń do Mikołaja. W drugim oknie `lk agent logs`. Pierwsze połączenie po przerwie może łączyć się dłużej (agent „budzi się” do ~20 s).

## Limity i bezpieczniki

- LiveKit Cloud, darmowy plan: do 5 rozmów naraz, 1000 minut agenta miesięcznie (twardy limit), uśpienie agenta po bezczynności.
- Nasz budżet: `CALL_DAILY_MINUTES` (każda rozmowa rezerwuje 5 minut).
- Wyłącznik awaryjny: w konsoli Upstash `SET calls:off 1`, włączenie: `DEL calls:off`.

## Przed udostępnieniem linku innym

- [ ] Strona prywatności (`/prywatnosc`, teraz 404).
- [ ] Cloudflare Turnstile na formularzu.
- [ ] Wymiana wszystkich kluczy API, potem aktualizacja: Vercel (Environment Variables + redeploy), `lk agent update-secrets --secrets-file .env`, lokalne `.env`.
