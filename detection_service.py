import cv2
import time
from ultralytics import YOLO

model = YOLO("yolov8n.pt")

def start_webcam_detection(camera_index=0):
    cap = cv2.VideoCapture(camera_index)

    if not cap.isOpened():
        print("❌ Cannot open camera")
        return

    print("✅ Camera started. Press Q to quit.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        results = model(frame)

        people_count = 0

        for r in results:
            for box in r.boxes:
                cls = int(box.cls[0])
                if model.names[cls] == "person":
                    people_count += 1

        annotated = results[0].plot()

        cv2.putText(
            annotated,
            f"People: {people_count}",
            (20, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )

        cv2.imshow("Laminar Detection", annotated)

        if cv2.getWindowProperty("Laminar Detection", cv2.WND_PROP_VISIBLE) < 1:
            break

        key=cv2.waitKey(1)
        if key==ord("q") or key==ord("Q"):
            break
        
        time.sleep(0.03)

    cap.release()
    cv2.destroyAllWindows()


# 👇 THIS MUST BE AT ROOT LEVEL (NO INDENT)
if __name__ == "__main__":
    start_webcam_detection()