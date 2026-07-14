import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, Text
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="technician")  # admin, technician, manager
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    chat_history = relationship("ChatHistory", back_populates="user", cascade="all, delete-orphan")

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    vin = Column(String, unique=True, index=True, nullable=False)
    model = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    fuel_type = Column(String, nullable=False)
    engine = Column(String, nullable=False)
    mileage = Column(Integer, nullable=False)
    owner_name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    reports = relationship("RepairReport", back_populates="vehicle", cascade="all, delete-orphan")

class Manual(Base):
    __tablename__ = "manuals"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    category = Column(String, nullable=False)  # Honda, Toyota, Suzuki, Hyundai, Tata, Mahindra, EV
    upload_date = Column(DateTime, default=datetime.datetime.utcnow)

    chunks = relationship("ManualChunk", back_populates="manual", cascade="all, delete-orphan")

class ManualChunk(Base):
    __tablename__ = "manual_chunks"

    id = Column(Integer, primary_key=True, index=True)
    manual_id = Column(Integer, ForeignKey("manuals.id", ondelete="CASCADE"), nullable=False)
    page_number = Column(Integer, nullable=False)
    chunk_text = Column(Text, nullable=False)
    embedding_json = Column(Text, nullable=False)  # JSON representation of the float vector

    manual = relationship("Manual", back_populates="chunks")

class RepairReport(Base):
    __tablename__ = "repair_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_number = Column(String, unique=True, index=True, nullable=False)
    customer_name = Column(String, nullable=False)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False)
    complaint = Column(Text, nullable=False)
    diagnosis = Column(Text, nullable=False)
    repair_steps = Column(Text, nullable=False)
    parts_used = Column(Text, nullable=True)  # JSON or simple text list of parts and costs
    labour_cost = Column(Float, default=0.0)
    safety_notes = Column(Text, nullable=True)
    mechanic_name = Column(String, nullable=False)
    qr_code = Column(String, nullable=True)  # URL or base64
    signature_data = Column(Text, nullable=True)  # Base64 signature image drawing
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    vehicle = relationship("Vehicle", back_populates="reports")

class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    conversation_id = Column(String, index=True, nullable=False)
    message = Column(Text, nullable=False)
    is_user = Column(Boolean, default=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="chat_history")

class OCRLog(Base):
    __tablename__ = "ocr_logs"

    id = Column(Integer, primary_key=True, index=True)
    image_path = Column(String, nullable=False)
    ocr_text = Column(Text, nullable=True)
    response_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Setting(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    key_name = Column(String, unique=True, index=True, nullable=False)
    key_value = Column(String, nullable=False)
