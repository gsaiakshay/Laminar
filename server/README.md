Laminar — Backend scaffold

This folder contains a FastAPI backend scaffold with async SQLAlchemy, Celery, and Docker support.

Quick start (development):

```bash
cp .env.example .env
docker-compose up --build
```

See `requirements.txt` for pinned Python dependencies.

AI / Inference (optional):

To enable YOLO inference and other AI features, install the optional requirements:

```bash
pip install -r requirements-ai.txt
```

Notes:
- Installing `torch` should follow the official instructions at https://pytorch.org for your platform (CPU/GPU).
- The provided `app/services/detection.py` will attempt to use `ultralytics` if available and falls back to a stub when not.

