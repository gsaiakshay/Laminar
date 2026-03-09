import asyncio
import logging
from pathlib import Path

from app.celery_app import celery_app
from app.db import SessionLocal
from app.models import CrowdData
from app.services.alert_service import create_alert_if_needed
from app.services.risk_service import calculate_and_store_risk

try:
    from ultralytics import YOLO
    import cv2
except Exception:
    YOLO = None
    cv2 = None

logger = logging.getLogger(__name__)

# -----------------------------------------
# Load YOLO model ONCE when worker starts
# -----------------------------------------
MODEL_PATH = Path("models/yolov8n.pt")

model = None

if YOLO:
    try:
        if MODEL_PATH.exists():
            model = YOLO(str(MODEL_PATH))
            logger.info("YOLO model loaded successfully")
        else:
            logger.error(f"YOLO model not found at {MODEL_PATH}")
    except Exception:
        logger.exception("Failed to load YOLO model")


# -----------------------------------------
# Detection Task
# -----------------------------------------
@celery_app.task(bind=True)
def run_detection(self, camera_id: int = 1):

    logger.info(f"Starting detection task for camera {camera_id}")

    if model is None or cv2 is None:
        logger.error("YOLO or OpenCV not available")
        return {
            "status": "error",
            "message": "YOLO not available"
        }

    # -----------------------------------------
    # Load test image (simulation for camera)
    # -----------------------------------------
    cap = cv2.VideoCapture(0,cv2.CAP_DSHOW)  # Use webcam for testing

    if not cap.isOpened():
        return {
            "status": "error",
            "message": "Camera not accessible"
        }

    ret, frame = cap.read()
    cap.release()

    if not ret:
        return {
            "status": "error",
            "message": "Failed to capture frame"
        }

    # -----------------------------------------
    # Run YOLO Detection
    # -----------------------------------------
    results = model(frame)

    people_count = 0
    detections = []

    for r in results:
        if r.boxes is None:
            continue
        for box in r.boxes:

            cls = int(box.cls[0])
            conf = float(box.conf[0])
            label = model.names[cls]

            # Only store person detections
            if label == "person":

                people_count += 1

                bbox = box.xyxy[0].tolist()

                detections.append({
                    "class": label,
                    "confidence": conf,
                    "bbox": bbox
                })

    logger.info(f"People detected: {people_count}")

    # -----------------------------------------
    # Store Crowd Data
    # -----------------------------------------
    db = SessionLocal()

    try:
        crowd = CrowdData(
            venue_id=1,
            count=people_count
        )

        db.add(crowd)
        db.commit()

        logger.info("Crowd data stored in DB")

    except Exception:
        logger.exception("Failed storing crowd data")

    finally:
        db.close()

    # -----------------------------------------
    # Risk + Alert Pipeline
    # -----------------------------------------
    risk_data = None

    try:
     # Run async risk calculation
        risk_data = asyncio.run(
            calculate_and_store_risk(venue_id=1)
        )

        if risk_data:
            logger.info(f"Risk level calculated:{risk_data['risk_level']}")

        # Run alert pipeline
        create_alert_if_needed(
            venue_id=1,
            person_count=people_count
        )

    except Exception:
        logger.exception("Risk/Alert pipeline failed")
    # -----------------------------------------
    # Return Task Result
    # -----------------------------------------
    return {
        "status": "completed",
        "camera_id": int(camera_id),
        "people_detected": int(people_count),
        "risk": risk_data if risk_data else {"risk_level": "LOW"},
        "detections": detections
    }
