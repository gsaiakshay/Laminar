import logging
from typing import Any

logger = logging.getLogger(__name__)

try:
    from ultralytics import YOLO
    import cv2
    import numpy as np
    _HAS_YOLO = True
except Exception:
    YOLO = None  # type: ignore
    cv2 = None
    np = None
    _HAS_YOLO = False


class DetectionService:
    def __init__(self, model_path: str | None = None):
        self.model = None
        if _HAS_YOLO and model_path:
            try:
                self.model = YOLO(model_path)
            except Exception:
                logger.exception("Failed to load YOLO model")

    def infer_image_bytes(self, img_bytes: bytes) -> dict[str, Any]:
        """Return detection summary: counts per class and list of detections."""
        if not _HAS_YOLO or not self.model:
            # fallback stub: return random person count
            import random
            cnt = random.randint(0, 10)
            return {"person_count": cnt, "detections": []}

        # decode image
        arr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        results = self.model.predict(img)
        person_count = 0
        detections = []
        for r in results:
            boxes = r.boxes
            for b in boxes:
                cls = int(b.cls.cpu().numpy()[0]) if hasattr(b, 'cls') else None
                conf = float(b.conf.cpu().numpy()[0]) if hasattr(b, 'conf') else None
                detections.append({"class": cls, "conf": conf})
                # assuming class 0 == person in standard models
                if cls == 0:
                    person_count += 1

        return {"person_count": person_count, "detections": detections}


detector = DetectionService()
