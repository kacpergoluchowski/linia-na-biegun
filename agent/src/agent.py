"""Agent Świętego Mikołaja (demo pipeline'u).

STT (Deepgram) -> LLM (OpenAI) -> TTS (ElevenLabs) -> opcjonalnie awatar wideo (Simli).
"""

from __future__ import annotations

import asyncio
import json
import logging
import os

from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    ConversationItemAddedEvent,
    JobContext,
    TurnHandlingOptions,
    cli,
    inference,
)
from livekit.plugins import anam, deepgram, elevenlabs, liveavatar, openai, simli

from prompts import DEMO_CHILD, SANTA_GOODBYE, Child, santa_greeting, santa_instructions

load_dotenv()

logger = logging.getLogger("mikolaj")

MAX_CALL_SECONDS = int(os.getenv("MAX_CALL_SECONDS", "300"))
GOODBYE_BEFORE_END_SECONDS = 25


def read_child(ctx: JobContext) -> Child:
    """Dane dziecka przychodzą jako JSON w metadanych dispatchu albo pokoju.
    W demo (bez backendu) używamy danych testowych."""
    for raw in (ctx.job.metadata, ctx.room.metadata):
        if not raw:
            continue
        try:
            data = json.loads(raw)
            child_data = data.get("child", data) if isinstance(data, dict) else None
            if isinstance(child_data, dict) and child_data.get("name"):
                return Child.from_dict(child_data)
        except json.JSONDecodeError:
            logger.warning("Nieprawidłowy JSON w metadanych, używam danych testowych")
    logger.info("Brak danych dziecka w metadanych, używam danych testowych (DEMO_CHILD)")
    return DEMO_CHILD


async def start_avatar(session: AgentSession, ctx: JobContext) -> None:
    provider = os.getenv("AVATAR_PROVIDER", "simli").strip().lower()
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
        super().__init__(instructions=santa_instructions(child))
        self.child = child

    async def on_enter(self) -> None:
        # Mikołaj odzywa się pierwszy.
        self.session.generate_reply(instructions=santa_greeting(self.child))


server = AgentServer()


@server.rtc_session()
async def entrypoint(ctx: JobContext) -> None:
    await ctx.connect()
    child = read_child(ctx)
    logger.info("Start rozmowy z dzieckiem: %s", child.name)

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
        ),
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

    # record=False: rozmowy nie są nagrywane (obiecujemy to rodzicom).
    await session.start(agent=Santa(child), room=ctx.room, record=False)

    # Twardy limit długości rozmowy: Mikołaj sam się żegna, potem kończymy.
    async def _call_timer() -> None:
        await asyncio.sleep(max(MAX_CALL_SECONDS - GOODBYE_BEFORE_END_SECONDS, 10))
        logger.info("Limit czasu: Mikołaj się żegna")
        try:
            handle = session.generate_reply(
                instructions=SANTA_GOODBYE, allow_interruptions=False
            )
            await asyncio.wait_for(handle.wait_for_playout(), timeout=GOODBYE_BEFORE_END_SECONDS)
        except Exception:
            logger.exception("Problem przy pożegnaniu")
        await asyncio.sleep(2)
        ctx.shutdown(reason="limit czasu rozmowy")

    timer = asyncio.create_task(_call_timer())

    async def _cancel_timer() -> None:
        timer.cancel()

    ctx.add_shutdown_callback(_cancel_timer)


if __name__ == "__main__":
    cli.run_app(server)
