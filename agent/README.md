# Agent postaci

Agent prowadzi rozmowę z dzieckiem:

`głos dziecka → Deepgram (STT) → OpenAI (LLM) → ElevenLabs (TTS) → Anam (awatar wideo)`

Agent mówi po polsku, odzywa się pierwszy, korzysta z danych z formularza, nie nagrywa rozmów i sam się żegna przed limitem czasu.

## Wymagania

- Python 3.11+
- [uv](https://docs.astral.sh/uv/): `pip install uv`
- Klucze API: LiveKit Cloud, Deepgram, OpenAI, ElevenLabs, Anam

## Instalacja

W terminalu, w folderze `agent`:

```powershell
uv sync
copy .env.example .env
```

Uzupełnij klucze w `.env` (nigdy w `.env.example`). Potem jednorazowo pobierz modele pomocnicze:

```powershell
uv run src/agent.py download-files
```

## Rozmowa z aplikacji (docelowo)

1. Uruchom agenta:
   ```powershell
   uv run src/agent.py dev
   ```
2. W drugim terminalu uruchom aplikację (`pnpm dev` w folderze `web`), wypełnij formularz i zadzwoń do Mikołaja.

Agent nie dołącza sam do pokoi. Wzywa go aplikacja po nazwie `linia-na-biegun` (stała `AGENT_NAME`, taka sama w `web/src/lib/livekit.ts`) i przekazuje w metadanych zgłoszenie rozmowy:

```json
{"character": "mikolaj", "child": {"name": "Zosia", "age": 6, "gender": "girl", "achievements": "...", "favorites": "...", "wish": "..."}, "maxSeconds": 300}
```

Agent jeszcze raz przycina i czyści dane dziecka, a w prompcie oddziela je od instrukcji jako informacje od rodzica, nie polecenia. Awatar startuje dopiero, gdy dziecko dołączy (najwyżej 30 s czekania). Gdy dziecko się rozłączy albo minie limit czasu, pokój jest usuwany razem z awatarem.

## Szybki test w terminalu (bez aplikacji)

```powershell
uv run src/agent.py console
```

Mówisz do mikrofonu, Mikołaj odpowiada z głośników. Bez awatara, z danymi testowymi (`DEMO_CHILD`, „Zosia”). Prompt możesz testować, pisząc zamiast mówić:

```powershell
uv run src/agent.py console --text
```

## Co obserwować

W logach agenta po każdej odpowiedzi pojawia się linia:

```
Opóźnienie odpowiedzi: ~0.95 s (koniec wypowiedzi 0.40, LLM 0.30, TTS 0.25, odtwarzanie 0.00)
```

Cel: łącznie poniżej ~1 s. Na końcu rozmowy w logach jest podsumowanie zużycia (minuty STT, tokeny LLM, znaki TTS), z którego policzysz koszt minuty.

## Struktura

- `src/agent.py`: zgłoszenie rozmowy z metadanych, konfiguracja sesji (STT, LLM, TTS, wykrywanie końca wypowiedzi, awatar), limit czasu, logi opóźnień.
- `src/prompts.py`: dane dziecka, osobowość Mikołaja, wspólne zasady rozmowy, powitanie, pożegnanie i dane testowe.
- `Dockerfile`, `.dockerignore`: obraz dla LiveKit Cloud. Wdrożenie opisuje `docs/deploy.md`.
