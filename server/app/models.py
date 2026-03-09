from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Float,
    Text,
    Boolean,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db import Base


# =====================================================
# VENUE
# =====================================================

class Venue(Base):
    __tablename__ = "venues"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    capacity = Column(Integer, nullable=True)

    cameras = relationship("Camera", back_populates="venue", cascade="all, delete")
    crowd_data = relationship("CrowdData", back_populates="venue")
    risks = relationship("Risk", back_populates="venue")
    alerts = relationship("Alert", back_populates="venue")


# =====================================================
# CAMERA
# =====================================================

class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)
    name = Column(String(255))
    rtsp_url = Column(Text)
    active = Column(Boolean, default=True)

    venue = relationship("Venue", back_populates="cameras")

# =====================================================
# CROWD DATA (Time Series)
# =====================================================

class CrowdData(Base):
    __tablename__ = "crowd_data"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    count = Column(Integer, nullable=False)

    venue = relationship("Venue", back_populates="crowd_data")

    __table_args__ = (
        Index("idx_venue_timestamp", "venue_id", "timestamp"),
    )


# =====================================================
# PREDICTION
# =====================================================

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    predicted_count = Column(Integer, nullable=False)


# =====================================================
# RISK ENGINE MODEL
# =====================================================

class Risk(Base):
    __tablename__ = "risks"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)

    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    # Risk components
    risk_level = Column(String, nullable=False)
    density_score = Column(Float, nullable=False)
    growth_rate = Column(Float, nullable=False)
    capacity_ratio = Column(Float, nullable=False)

    # Final normalized risk score (0–100)
    risk_score = Column(Float, nullable=False)

    venue = relationship("Venue", back_populates="risks")

    __table_args__ = (
        Index("idx_risk_venue_timestamp", "venue_id", "timestamp"),
    )


# =====================================================
# ALERT
# =====================================================

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    message = Column(Text)

    venue = relationship("Venue", back_populates="alerts")


# =====================================================
# AUDIT LOG
# =====================================================

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

# =========================
# USER
# =========================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class CrowdHistory(Base):
    __tablename__ = "crowd_history"

    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer,index=True)
    camera_id = Column(Integer,index=True)
    people_count = Column(Integer)
    risk_level = Column(String)
    timestamp = Column(DateTime,default=datetime.utcnow)
    