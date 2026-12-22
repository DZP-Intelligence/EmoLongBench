FROM python:3.11-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PYTHONPATH=/app/src:/app/runtime:/app/operator \
    HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 TMPDIR=/dev/shm OUTPUT_DIR=/outputs
COPY requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt
COPY model/ /app/model/
COPY runtime/ /app/runtime/
COPY operator/ /app/operator/
COPY src/ /app/src/
COPY app/ /app/
COPY sealed/ /app/sealed/
RUN mkdir -p /outputs && chown 10001:10001 /outputs
USER 10001:10001
ENTRYPOINT ["python","/app/run.py"]
