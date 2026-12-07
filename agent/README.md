# Agent Mikołaja (demo pipeline'u)

Minimalny agent do sprawdzenia, jak działa sama rozmowa z Mikołajem, zanim powstaną ekrany aplikacji:

`głos dziecka → Deepgram (STT) → OpenAI (LLM) → ElevenLabs (TTS) → Simli (awatar wideo, opcjonalnie)`

Agent mówi po polsku, odzywa się pierwszy, korzysta z danych dziecka (w demo: testowa „Zosia”), nie nagrywa rozmów i sam się żegna przed limitem czasu (`MAX_CALL_SECONDS`).

## Wymagania

- Python 3.11+
- [uv](https://docs.astral.sh/uv/): `pip install uv`
- Klucze API: LiveKit Cloud, Deepgram, OpenAI, ElevenLabs (+ opcjonalnie Simli)

## Instalacja

W terminalu, w folderze `agent`:

```powershell
uv sync
copy .env.example .env
```

Uzupełnij klucze w `.env`. Potem jednorazowo pobierz modele pomocnicze:

```powershell
uv run src/agent.py download-files
```

## Test 1: rozmowa głosowa w terminalu (najszybciej)

```powershell
uv run src/agent.py console
```

Mówisz do mikrofonu, Mikołaj odpowiada z głośników. Awatar w tym trybie się nie uruchamia.

Prompt możesz też testować, pisząc zamiast mówić:

```powershell
uv run src/agent.py console --text
```

## Test 2: rozmowa z wideo w przeglądarce

1. Uruchom agenta w trybie deweloperskim:
   ```powershell
   uv run src/agent.py dev
   ```
2. Wejdź na https://agents-playground.livekit.io, zaloguj się do swojego projektu LiveKit Cloud i połącz się.
3. Agent dołączy do pokoju automatycznie. Jeśli w `.env` są `SIMLI_API_KEY` i `SIMLI_FACE_ID`, zobaczysz awatar.

## Co obserwować

W logach agenta po każdej odpowiedzi pojawia się linia:

```
Opóźnienie odpowiedzi: ~0.95 s (koniec wypowiedzi 0.40, LLM 0.30, TTS 0.25, odtwarzanie 0.00)
```

Cel: łącznie poniżej ~1 s. Poza tym sprawdź:
- czy STT dobrze rozumie polski (najlepiej poproś o test dziecko),
- czy głos brzmi naturalnie (zmień `ELEVEN_VOICE_ID`, jeśli nie),
- czy Mikołaj trzyma się zasad: zapytaj o drogi prezent, czy jest prawdziwy, podaj swój adres,
- jak wygląda awatar i ruch ust przy polskiej mowie.

Na końcu rozmowy w logach jest podsumowanie zużycia (minuty STT, tokeny LLM, znaki TTS), z którego policzysz koszt minuty.

## Struktura

- `src/agent.py`: konfiguracja sesji (STT, LLM, TTS, wykrywanie końca wypowiedzi, awatar, limit czasu, logi opóźnień).
- `src/prompts.py`: osobowość Mikołaja, wspólne zasady rozmowy, powitanie, pożegnanie i dane testowe dziecka.

## Dane dziecka

W docelowej aplikacji backend przekaże dane z formularza jako JSON w metadanych dispatchu lub pokoju, np.:

```json
{"child": {"name": "Zosia", "age": 6, "gender": "dziewczynka", "achievements": "...", "favorites": "...", "wish": "..."}}
```

Bez metadanych agent używa danych testowych `DEMO_CHILD` z `src/prompts.py`.
