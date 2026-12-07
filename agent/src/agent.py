"""Agent postaci z Linii na Biegun.

Aplikacja web wzywa agenta po nazwie (AGENT_NAME) do nowego pokoju i przekazuje
w metadanych zgłoszenie rozmowy:
{"character": "mikolaj", "child": {...}, "maxSeconds": 300}

STT (Deepgram) -> LLM (OpenAI) -> TTS (ElevenLabs) -> awatar wideo (Anam).
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
from dataclasses import dataclass

from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    ConversationItemAddedEvent,
    JobContext,
    TurnHandlingOptions,
    UserStateChangedEvent,
    cli,
    inference,
    room_io,
)
from livekit.agents.beta.tools import EndCallTool
from livekit.plugins import anam, deepgram, elevenlabs, liveavatar, openai, simli

from prompts import (
    DEMO_CHILD,
    END_CALL_HINT,
    SANTA_CHILD_SAID_GOODBYE,
    SANTA_GOODBYE,
    SANTA_SILENCE_GOODBYE,
    SANTA_SILENCE_NUDGE,
    Child,
    santa_greeting,
    santa_instructions,
)

load_dotenv()

logger = logging.getLogger("mikolaj")

# Musi się zgadzać z AGENT_NAME w web/src/lib/livekit.ts.
AGENT_NAME = "linia-na-biegun"
# Górna granica długości rozmowy. Web może zażądać krótszej, nigdy dłuższej.
MAX_CALL_SECONDS = int(os.getenv("MAX_CALL_SECONDS", "300"))
GOODBYE_BEFORE_END_SECONDS = 25
# Po tylu sekundach ciszy (dziecko i Mikołaj milczą) Mikołaj zagaduje.
# Gdy cisza trwa dalej, żegna się i kończy rozmowę.
SILENCE_SECONDS = 12
# Tyle czekamy, aż dziecko dołączy do pokoju. Awatar startuje dopiero potem,
# więc porzucone połączenie nic nie kosztuje.
PARTICIPANT_WAIT_SECONDS = 30
# Identyfikatory jak w web/src/lib/characters.ts. Elf i Pani Mikołajowa dojdą później.
SUPPORTED_CHARACTERS = {"mikolaj"}


@dataclass(frozen=True)
class CallRequest:
    character: str
    child: Child
    max_seconds: int


def read_call_request(ctx: JobContext) -> CallRequest:
    """Zgłoszenie rozmowy z metadanych wezwania. Bez metadanych (tryb console)
    rozmawiamy z Mikołajem i testową Zosią. Błędne zgłoszenie rzuca ValueError."""
    if not ctx.job.metadata:
        return CallRequest("mikolaj", DEMO_CHILD, MAX_CALL_SECONDS)

    data = json.loads(ctx.job.metadata)  # JSONDecodeError dziedziczy po ValueError
    if not isinstance(data, dict) or not isinstance(data.get("child"), dict):
        raise ValueError("brak danych dziecka w metadanych")
    character = data.get("character")
    if character not in SUPPORTED_CHARACTERS:
        raise ValueError(f"nieobsługiwana postać: {character!r}")

    max_seconds = int(data.get("maxSeconds", MAX_CALL_SECONDS))
    return CallRequest(
        character=character,
        child=Child.from_dict(data["child"]),
        max_seconds=min(max(max_seconds, 60), MAX_CALL_SECONDS),
    )


async def end_call(ctx: JobContext, reason: str) -> None:
    """Kończy rozmowę, zanim zaczęła się sesja. Usunięcie pokoju rozłącza dziecko,
    a przeglądarka pokaże błąd połączenia."""
    logger.info("Rozmowa nie wystartowała: %s", reason)
    await ctx.delete_room()
    ctx.shutdown(reason=reason)


async def start_avatar(session: AgentSession, ctx: JobContext) -> None:
    provider = os.getenv("AVATAR_PROVIDER", "anam").strip().lower()
    name = "Święty Mikołaj"
    try:
        if provider == "anam":
            avatar = anam.AvatarSession(
                persona_config=anam.PersonaConfig(name=name, avatarId=os.environ["ANAM_AVATAR_ID"]),
                avatar_participant_name=name,
            )
        elif provider == "liveavatar":
            avatar = liveavatar.AvatarSession(
                avatar_id=os.environ["LIVEAVATAR_AVATAR_ID"],
                video_quality=os.getenv("LIVEAVATAR_VIDEO_QUALITY", "high"),
                avatar_participant_name=name,
            )
        elif provider == "simli":
            avatar = simli.AvatarSession(
                simli_config=simli.SimliConfig(
                    api_key=os.environ["SIMLI_API_KEY"],
                    face_id=os.environ["SIMLI_FACE_ID"],
                    max_session_length=MAX_CALL_SECONDS + 30,
                ),
                avatar_participant_name=name,
            )
        else:
            logger.info("AVATAR_PROVIDER=%s: bez awatara, tylko głos", provider)
            return
    except KeyError as e:
        logger.warning("Brak zmiennej %s w .env dla awatara %s, tryb tylko głosowy", e, provider)
        return
    await avatar.start(session, room=ctx.room)
    logger.info("Awatar uruchomiony: %s", provider)


class Santa(Agent):
    def __init__(self, child: Child) -> None:
        super().__init__(
            instructions=santa_instructions(child),
            tools=[
                # Dziecko mówi „pa pa”: Mikołaj się żegna, a po pożegnaniu sesja się zamyka
                # (pokój usuwa delete_room_on_close). Nie działa w trakcie powitania.
                EndCallTool(
                    extra_description=END_CALL_HINT,
                    end_instructions=SANTA_CHILD_SAID_GOODBYE,
                    delete_room=False,
                    ignore_on_enter=True,
                )
            ],
        )
        self.child = child

    async def on_enter(self) -> None:
        # Mikołaj odzywa się pierwszy.
        self.session.generate_reply(instructions=santa_greeting(self.child))


server = AgentServer()


# agent_name: agent nie dołącza sam do każdego pokoju, tylko gdy web go wezwie.
@server.rtc_session(agent_name=AGENT_NAME)
async def entrypoint(ctx: JobContext) -> None:
    try:
        call = read_call_request(ctx)
    except ValueError as e:
        await end_call(ctx, f"nieprawidłowe zgłoszenie rozmowy ({e})")
        return

    await ctx.connect()
    if not ctx.is_fake_job():
        try:
            await asyncio.wait_for(ctx.wait_for_participant(), PARTICIPANT_WAIT_SECONDS)
        except TimeoutError:
            await end_call(ctx, "dziecko nie dołączyło do rozmowy")
            return

    logger.info("Start rozmowy: %s, maks. %s s", call.character, call.max_seconds)

    session = AgentSession(
        stt=deepgram.STT(
            model=os.getenv("DEEPGRAM_MODEL", "nova-3"),
            language="pl",
        ),
        llm=openai.LLM(
            model=os.getenv("LLM_MODEL", "gpt-4.1-mini"),
            temperature=0.8,
            store=False,
        ),
        tts=elevenlabs.TTS(
            voice_id=os.environ["ELEVEN_VOICE_ID"],
            model=os.getenv("ELEVEN_MODEL", "eleven_flash_v2_5"),
            language="pl",
            voice_settings=elevenlabs.VoiceSettings(
                # Mikołaj mówi spokojnie i wolno: speed 0.7 (najwolniej) do 1.2.
                speed=float(os.getenv("ELEVEN_SPEED", "0.85")),
                stability=float(os.getenv("ELEVEN_STABILITY", "0.6")),
                similarity_boost=0.8,
            ),
        ),
        turn_handling=TurnHandlingOptions(
            # Model wykrywania końca wypowiedzi: dzieci robią długie pauzy w środku zdania.
            turn_detection=inference.TurnDetector(),
            endpointing={
                "min_delay": float(os.getenv("ENDPOINT_MIN_DELAY", "0.5")),
                "max_delay": float(os.getenv("ENDPOINT_MAX_DELAY", "2.0")),
            },
            preemptive_generation={"enabled": True},
            interruption={
                # Kaszel, szelest albo samo „yyy” nie przerywa Mikołaja: potrzeba
                # dłuższej wypowiedzi z co najmniej jednym rozpoznanym słowem.
                "min_duration": 0.8,
                "min_words": 1,
                # Gdy przerwanie okaże się fałszywe, Mikołaj kończy swoje zdanie.
                "resume_false_interruption": True,
            },
        ),
        user_away_timeout=SILENCE_SECONDS,
    )

    # Logowanie opóźnień każdej tury: ile mija od końca wypowiedzi dziecka
    # do pierwszego dźwięku Mikołaja. Cel: poniżej ~1 s.
    last_user_metrics: dict = {}

    @session.on("conversation_item_added")
    def _on_item(ev: ConversationItemAddedEvent) -> None:
        item = ev.item
        m = getattr(item, "metrics", None) or {}
        role = getattr(item, "role", None)
        if role == "user":
            last_user_metrics.clear()
            last_user_metrics.update(m)
        elif role == "assistant" and last_user_metrics:
            eot = last_user_metrics.get("end_of_turn_delay", 0.0)
            ttft = m.get("llm_node_ttft", 0.0)
            ttfb = m.get("tts_node_ttfb", 0.0)
            playback = m.get("playback_latency", 0.0)
            total = eot + ttft + ttfb + playback
            logger.info(
                "Opóźnienie odpowiedzi: ~%.2f s (koniec wypowiedzi %.2f, LLM %.2f, TTS %.2f, odtwarzanie %.2f)",
                total, eot, ttft, ttfb, playback,
            )
            last_user_metrics.clear()

    async def _log_usage() -> None:
        logger.info("Zużycie w rozmowie: %s", session.usage)

    ctx.add_shutdown_callback(_log_usage)

    # Awatar wideo. Dostawcę wybierasz w .env: AVATAR_PROVIDER=anam | liveavatar | simli | none.
    if not ctx.is_fake_job():
        await start_avatar(session, ctx)
    else:
        logger.info("Tryb console: bez awatara, tylko głos")

    await session.start(
        agent=Santa(call.child),
        room=ctx.room,
        room_options=room_io.RoomOptions(
            # Dziecko tylko mówi; wiadomości tekstowych z przeglądarki nie przyjmujemy.
            text_input=False,
            # Gdy dziecko się rozłączy, pokój znika razem z awatarem.
            delete_room_on_close=True,
        ),
        # Rozmowy nie są nagrywane (obiecujemy to rodzicom).
        record=False,
    )

    # Pożegnanie z inicjatywy Mikołaja (limit czasu albo cisza). Mówi bez
    # przerywania, a potem zamykamy sesję, co usuwa pokój razem z awatarem.
    saying_goodbye = False

    async def _say_goodbye(instructions: str, reason: str) -> None:
        nonlocal saying_goodbye
        if saying_goodbye:
            return
        saying_goodbye = True
        logger.info("Mikołaj się żegna: %s", reason)
        try:
            handle = session.generate_reply(instructions=instructions, allow_interruptions=False)
            await asyncio.wait_for(handle.wait_for_playout(), timeout=GOODBYE_BEFORE_END_SECONDS)
        except Exception:
            logger.exception("Problem przy pożegnaniu")
        await asyncio.sleep(2)
        session.shutdown()

    # Cisza: najpierw Mikołaj zagaduje, a jeśli dziecko dalej milczy, żegna się.
    silent_rounds = 0
    silence_goodbye: asyncio.Task[None] | None = None

    @session.on("user_state_changed")
    def _on_user_state(ev: UserStateChangedEvent) -> None:
        nonlocal silent_rounds, silence_goodbye
        if ev.new_state == "speaking":
            silent_rounds = 0
        elif ev.new_state == "away" and not saying_goodbye:
            silent_rounds += 1
            if silent_rounds == 1:
                session.generate_reply(instructions=SANTA_SILENCE_NUDGE)
            else:
                silence_goodbye = asyncio.create_task(
                    _say_goodbye(SANTA_SILENCE_GOODBYE, "dziecko milczy")
                )

    # Twardy limit długości rozmowy.
    async def _call_timer() -> None:
        await asyncio.sleep(max(call.max_seconds - GOODBYE_BEFORE_END_SECONDS, 10))
        await _say_goodbye(SANTA_GOODBYE, "limit czasu rozmowy")

    timer = asyncio.create_task(_call_timer())

    async def _cancel_timer() -> None:
        timer.cancel()

    ctx.add_shutdown_callback(_cancel_timer)


if __name__ == "__main__":
    cli.run_app(server)
