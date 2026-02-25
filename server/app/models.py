from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, Text, Boolean, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .db import Base


class Venue(Base):
    __tablename__ = "venues"
    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False)
    capacity = Column(Integer, nullable=True)
    cameras = relationship("Camera", back_populates="venue")
    Index('idx_venue_name', name)


class Camera(Base):
    __tablename__ = "cameras"
    id = Column(Integer, primary_key=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False)
    name = Column(String(255))
    rtsp_url = Column(Text)
    active = Column(Boolean, default=True)
    venue = relationship("Venue", back_populates="cameras")
    Index('idx_camera_venue_id', venue_id)


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(255))


class CrowdData(Base):
    __tablename__ = "crowd_data"
    id = Column(Integer, primary_key=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    count = Column(Integer, nullable=False)


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    predicted_count = Column(Integer, nullable=False)


class Risk(Base):
    __tablename__ = "risks"
    id = Column(Integer, primary_key=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    score = Column(Float)


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    message = Column(Text)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
