# Obraz agenta dla LiveKit Cloud (na podstawie szablonu uv od LiveKit).
# Sekrety NIE trafiają do obrazu: LiveKit Cloud wstrzykuje je przy starcie.
ARG PYTHON_VERSION=3.13
FROM ghcr.io/astral-sh/uv:python${PYTHON_VERSION}-bookworm-slim AS base

ENV PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    HF_HOME=/app/.cache/huggingface \
    TORCH_HOME=/app/.cache/torch

FROM base AS build

RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc g++ python3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Najpierw same zależności, żeby zmiana kodu nie przebudowywała całego obrazu.
COPY pyproject.toml uv.lock ./
RUN uv sync --locked

COPY . .
# Modele pomocnicze pobieramy przy budowaniu, a nie przy każdym starcie.
RUN uv run src/agent.py download-files

FROM base

RUN useradd --uid 10001 --create-home appuser
COPY --from=build --chown=appuser:appuser /app /app
WORKDIR /app
USER appuser

CMD ["uv", "run", "src/agent.py", "start"]
