from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    full_name: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Optional[str] = "technician"  # admin, technician, manager

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# Vehicle Schemas
class VehicleCreate(BaseModel):
    vin: str
    model: str
    year: int
    fuel_type: str
    engine: str
    mileage: int
    owner_name: str

class VehicleResponse(BaseModel):
    id: int
    vin: str
    model: str
    year: int
    fuel_type: str
    engine: str
    mileage: int
    owner_name: str
    created_at: datetime

    class Config:
        from_attributes = True

# Manual Schemas
class ManualResponse(BaseModel):
    id: int
    filename: str
    file_path: str
    category: str
    upload_date: datetime

    class Config:
        from_attributes = True

# Chat Schemas
class ChatRequest(BaseModel):
    conversation_id: str
    message: str
    category: Optional[str] = None  # to filter RAG context by manual category

class ChatCitation(BaseModel):
    filename: str
    page_number: int
    text_preview: str

class ChatResponse(BaseModel):
    answer: str
    citations: List[ChatCitation]
    confidence_score: float

# OCR Schemas
class OCRResponse(BaseModel):
    detected_text: str
    explanation: str
    causes: List[str]
    repair_steps: List[str]
    severity: str  # e.g., Critical (Red), Warning (Orange), Info (Blue)

# Repair Report Schemas
class PartItem(BaseModel):
    part_name: str
    quantity: int
    cost: float

class ReportCreate(BaseModel):
    customer_name: str
    vehicle_id: int
    complaint: str
    diagnosis: str
    repair_steps: str
    parts_used: List[PartItem]
    labour_cost: float
    safety_notes: Optional[str] = ""
    mechanic_name: str
    signature_data: Optional[str] = None  # Base64 Canvas Drawing

class ReportResponse(BaseModel):
    id: int
    report_number: str
    customer_name: str
    vehicle_id: int
    complaint: str
    diagnosis: str
    repair_steps: str
    parts_used: Optional[str] = None
    labour_cost: float
    safety_notes: Optional[str] = None
    mechanic_name: str
    qr_code: Optional[str] = None
    signature_data: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Setting Schemas
class SettingCreate(BaseModel):
    key_name: str
    key_value: str

class SettingResponse(BaseModel):
    key_name: str
    key_value: str

    class Config:
        from_attributes = True
