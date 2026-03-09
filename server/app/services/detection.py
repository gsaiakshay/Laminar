import logging
from typing import Any, List, Dict

logger = logging.getLogger(__name__)

try:
    from ultralytics import YOLO
    import cv2
    import numpy as np

    _HAS_YOLO = True
except Exception:
    YOLO = None
    cv2 = None
    np = None
    _HAS_YOLO = False


class DetectionService:
    """
    YOLO Detection Service

    Handles:
    - image byte detection
    - frame detection (camera/video)
    """

    def __init__(self, model_path: str | None = None):

        self.model = None
        self.model_names = {}

        if not _HAS_YOLO:
            logger.warning("YOLO dependencies not installed")
            return

        if not model_path:
            logger.warning("No YOLO model path provided")
            return

        try:
            logger.info("Loading YOLO model...")

            self.model = YOLO(model_path)

            # store class names
            self.model_names = self.model.names

            logger.info("YOLO model loaded successfully")

        except Exception:
            logger.exception("Failed to load YOLO model")


    # --------------------------------------------------
    # Detect from image bytes
    # --------------------------------------------------
    def infer_image_bytes(self, img_bytes: bytes) -> Dict[str, Any]:

        if not _HAS_YOLO or self.model is None:
            return {
                "person_count": 0,
                "detections": []
            }

        try:
            arr = np.frombuffer(img_bytes, dtype=np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)

            if img is None:
                return {
                    "person_count": 0,
                    "detections": []
                }

            return self._run_detection(img)

        except Exception:
            logger.exception("Image detection failed")

            return {
                "person_count": 0,
                "detections": []
            }


    # --------------------------------------------------
    # Detect from video frame
    # --------------------------------------------------
    def infer_frame(self, frame) -> Dict[str, Any]:

        if not _HAS_YOLO or self.model is None:
            return {
                "person_count": 0,
                "detections": []
            }

        if frame is None:
            return {
                "person_count": 0,
                "detections": []
            }

        try:
            return self._run_detection(frame)

        except Exception:
            logger.exception("Frame detection failed")

            return {
                "person_count": 0,
                "detections": []
            }


    # --------------------------------------------------
    # Core YOLO Detection
    # --------------------------------------------------
    def _run_detection(self, image) -> Dict[str, Any]:

        results = self.model(image, stream=False)

        person_count = 0
        detections: List[Dict[str, Any]] = []

        for r in results:

            if r.boxes is None:
                continue

            boxes = r.boxes.xyxy.cpu().numpy()
            classes = r.boxes.cls.cpu().numpy()
            confs = r.boxes.conf.cpu().numpy()

            for box, cls, conf in zip(boxes, classes, confs):

                x1, y1, x2, y2 = box.tolist()

                cls = int(cls)
                conf = float(conf)

                label = self.model_names.get(cls, str(cls))

                detections.append({
                    "class_id": cls,
                    "class_name": label,
                    "confidence": round(conf, 4),
                    "bbox": [x1, y1, x2, y2]
                })

                # YOLO class 0 = person
                if cls == 0:
                    person_count += 1

        return {
            "person_count": person_count,
            "detections": detections
        }


# --------------------------------------------------
# Global Detector Instance
# --------------------------------------------------

detector = DetectionService(model_path="models/yolov8n.pt")
