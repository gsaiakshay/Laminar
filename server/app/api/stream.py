import cv2
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.services.detection import detector
from app.services.risk_service import calculate_and_store_risk
from app.services.crowd_services import save_crowd_data
import time
import asyncio

router = APIRouter(prefix="/stream", tags=["Camera Stream"])

latest_detection={
    "people_detected":0,
    "risk_level":"LOW",
    "alert":"None"
}

crowd_history = []
def generate_stream():

    cap = cv2.VideoCapture(0)

    while True:

        success, frame = cap.read()

        if not success:
            break

        result = detector.infer_frame(frame)

        people_count = result["person_count"]

        # draw detection boxes
        for det in result["detections"]:

            x1, y1, x2, y2 = map(int, det["bbox"])

            cv2.rectangle(
                frame,
                (x1, y1),
                (x2, y2),
                (0, 255, 0),
                2
            )

        #---------------------------------------------
        #Calculate risk
        #---------------------------------
        risk_level="LOW"
        if people_count >= 300:
            risk_level="HIGH"
        elif people_count >= 200:
            risk_level="MEDIUM"
        
        latest_detection["people_detected"]=people_count
        latest_detection["risk_level"]=risk_level
        save_crowd_data(
            venue_id=1,
            camera_id=1,
            people_count=people_count,
            risk_level=risk_level
        )
        alert="None"
        if people_count >= 300:
            alert="Critical crowd level"
        elif people_count >= 200:
            alert="High crowd level"
        elif people_count > 0:
            alert="Moderate crowd level"
        latest_detection["alert"]=alert

        crowd_history.append({
            "time":time.time(),
            "people":people_count
        })
        try:
            risk_data=asyncio.run(calculate_and_store_risk(venue_id=1))
            if risk_data:
                risk_level=risk_data["risk_level"]
        except Exception:
            pass        
        # ------------------------------------------------
        # Draw people count on screen
        # ------------------------------------------------
        cv2.putText(
            frame,
            f"People: {people_count}",
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255),
            2
        )
        # ------------------------------------------------
        # Draw Risk level on screen
        # ------------------------------------------------
        cv2.putText(
            frame,
            f"Risk: {risk_level}",
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (255, 0, 0),
            2
        )
        # ------------------------------------------------
        # Encode frame
        # ------------------------------------------------
        ret, buffer = cv2.imencode(".jpg", frame)

        frame_bytes = buffer.tobytes()

        yield (
            b"--frame\r\n"
            b"Content-Type: image/jpeg\r\n\r\n"
            + frame_bytes +
            b"\r\n"
        )


@router.get("/camera")
def camera_stream():
    return StreamingResponse(
        generate_stream(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )
