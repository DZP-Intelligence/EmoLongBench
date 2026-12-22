FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src \
    OUTPUT_DIR=/app/outputs

WORKDIR /app
COPY pyproject.toml README.md LICENSE ./
COPY src/emolongbench/*.py ./src/emolongbench/
COPY src/emolongbench/prompts/*.txt ./src/emolongbench/prompts/
COPY examples/profile_demo.json examples/counselor_messages.txt examples/demo_trace.jsonl ./examples/
COPY scripts/run_demo.py scripts/run_private_benchmark.py ./scripts/
RUN python -m pip install --no-cache-dir .

RUN mkdir -p /app/outputs
VOLUME ["/app/outputs"]

ENTRYPOINT ["emolongbench"]
CMD ["benchmark"]

