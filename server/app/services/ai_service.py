import logging
import requests

logger = logging.getLogger(__name__)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5-coder:7b"


def generate_crowd_analysis(person_count: int) -> str:
    """
    Calls Ollama HTTP API to generate intelligent crowd analysis.
    """

    prompt = f"""
You are an AI crowd safety monitoring assistant.

Detected crowd count: {person_count}

Rules:
- If count > 50 → High risk warning.
- If count between 20–50 → Moderate crowd, suggest monitoring.
- If count < 20 → Situation safe.

Respond in 1–2 professional sentences.
"""

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False
            },
            timeout=60
        )

        if response.status_code != 200:
            logger.error(f"Ollama error: {response.text}")
            return f"AI analysis unavailable. Crowd count: {person_count}"

        data = response.json()

        if "response" not in data:
            logger.error(f"Unexpected Ollama response: {data}")
            return f"AI analysis unavailable. Crowd count: {person_count}"

        return data["response"].strip()

    except Exception as e:
        logger.exception("Ollama HTTP call failed")
        return f"AI analysis unavailable. Crowd count: {person_count}"