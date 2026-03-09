from sqlalchemy.orm import Session
from app.db import SessionLocal
from app.models import CrowdHistory

def save_crowd_data(venue_id: int, camera_id: int, people_count: int, risk_level: str):
    db: Session = SessionLocal()

    row = CrowdHistory(
        venue_id=venue_id,
        camera_id=camera_id,
        people_count=people_count,
        risk_level=risk_level
    )

    db.add(row)
    db.commit()
    db.close()
    