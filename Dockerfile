FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src \
    OUTPUT_DIR=/app/outputs \
    PRIVATE_PROFILE_DIR=/private/cards

WORKDIR /app
COPY pyproject.toml README.md LICENSE ./
COPY src ./src
COPY examples ./examples
COPY scripts ./scripts
RUN python -m pip install --no-cache-dir .

# Private cards are intentionally supplied as a runtime read-only mount.
RUN mkdir -p /app/outputs /private/cards
VOLUME ["/app/outputs", "/private/cards"]

ENTRYPOINT ["emolongbench"]

