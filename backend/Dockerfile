FROM python:3.10-slim

WORKDIR /app

# System deps for OpenCV / DeepFace
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 libsm6 libxext6 libxrender-dev libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p data/photos data/faces data/delivery_photos

EXPOSE 5000
CMD ["gunicorn", "start_server:app", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120"]
