import os
import shutil
import base64
import uuid
import logging
import re
import datetime
import json
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.config import settings, DB_DIR, UPLOADS_DIR, MANUALS_DIR, REPORTS_DIR
from app.database import engine, get_db, Base
from app.models import User, Vehicle, Manual, ManualChunk, RepairReport, ChatHistory, OCRLog, Setting
from app.schemas import (
    UserCreate, UserResponse, Token, UserLogin,
    VehicleCreate, VehicleResponse,
    ManualResponse,
    ChatRequest, ChatResponse,
    OCRResponse,
    ReportCreate, ReportResponse,
    SettingCreate, SettingResponse
)
from app.auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, RoleChecker
)
from app.rag_engine import process_pdf_and_store, similarity_search, generate_ai_answer
from app.ocr_engine import scan_dashboard_image
from app.report_generator import generate_repair_pdf

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Vehicle AI Assistant API",
    description="Backend API for AI-Powered Vehicle Service & Diagnostic Assistant",
    version="1.0.0"
)

# CORS middleware for React Vite app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount directories as static endpoints so they can be viewed/downloaded
app.mount("/manuals", StaticFiles(directory=str(MANUALS_DIR)), name="manuals")
app.mount("/reports", StaticFiles(directory=str(REPORTS_DIR)), name="reports")

# Initialize default admin user if not exists
@app.on_event("startup")
def startup_populate():
    db = next(get_db())
    try:
        # Check if users exist
        admin_exists = db.query(User).filter(User.email == "admin@vehicleai.com").first()
        if not admin_exists:
            hashed_pass = get_password_hash("Admin123!")
            admin_user = User(
                email="admin@vehicleai.com",
                hashed_password=hashed_pass,
                full_name="System Administrator",
                role="admin"
            )
            db.add(admin_user)
            logger.info("Default administrator account created (admin@vehicleai.com).")
            
        manager_exists = db.query(User).filter(User.email == "manager@vehicleai.com").first()
        if not manager_exists:
            hashed_pass = get_password_hash("Manager123!")
            manager_user = User(
                email="manager@vehicleai.com",
                hashed_password=hashed_pass,
                full_name="Service Manager",
                role="manager"
            )
            db.add(manager_user)
            logger.info("Default manager account created (manager@vehicleai.com).")
            
        tech_exists = db.query(User).filter(User.email == "tech@vehicleai.com").first()
        if not tech_exists:
            hashed_pass = get_password_hash("Tech123!")
            tech_user = User(
                email="tech@vehicleai.com",
                hashed_password=hashed_pass,
                full_name="Lead Technician",
                role="technician"
            )
            db.add(tech_user)
            logger.info("Default technician account created (tech@vehicleai.com).")
            
        # Add basic test vehicle if empty
        if db.query(Vehicle).count() == 0:
            test_vehicle = Vehicle(
                vin="1YVHP88D94M543210",
                model="Toyota Camry 2.5L",
                year=2021,
                fuel_type="Hybrid",
                engine="A25A-FXS",
                mileage=45200,
                owner_name="John Doe"
            )
            db.add(test_vehicle)
            logger.info("Sample test vehicle loaded.")
            
        # Create some default settings if empty
        if db.query(Setting).count() == 0:
            db.add(Setting(key_name="GEMINI_API_KEY", key_value=""))
            db.add(Setting(key_name="OPENAI_API_KEY", key_value=""))
            db.add(Setting(key_name="LANGUAGE", key_value="en"))
            db.add(Setting(key_name="THEME", key_value="dark"))
            logger.info("Default configuration settings populated.")
            
        db.commit()
    except Exception as e:
        logger.error(f"Error during startup seeding: {e}")
        db.rollback()
    finally:
        db.close()


# ==========================================
# AUTHENTICATION API ENDPOINTS
# ==========================================

@app.post("/register", response_model=UserResponse)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """User signup endpoint."""
    user_exists = db.query(User).filter(User.email == user_in.email).first()
    if user_exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email is already registered."
        )
    
    hashed_pwd = get_password_hash(user_in.password)
    user = User(
        email=user_in.email,
        hashed_password=hashed_pwd,
        full_name=user_in.full_name,
        role=user_in.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@app.post("/login", response_model=Token)
async def login(
    request: Request,
    username: Optional[str] = Form(None), # For standard OAuth2 form-data logins
    password: Optional[str] = Form(None),
    json_in: Optional[UserLogin] = None,   # Keep parameter so it is documented in OpenAPI schema
    db: Session = Depends(get_db)
):
    """User login endpoint supporting both OAuth2 forms and raw JSON payloads."""
    email_val = username
    pass_val = password

    # Explicitly check request content type to handle raw JSON fetches from React
    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            body = await request.json()
            email_val = body.get("email") or body.get("username")
            pass_val = body.get("password")
        except Exception:
            pass
    elif not email_val and json_in:
        email_val = json_in.email
        pass_val = json_in.password

    if not email_val or not pass_val:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required"
        )

    user = db.query(User).filter(User.email == email_val).first()
    if not user or not verify_password(pass_val, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "full_name": user.full_name
    }

@app.get("/api/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Fetch current user session info."""
    return current_user


# ==========================================
# RAG CHAT ASSISTANT
# ==========================================

@app.post("/chat", response_model=ChatResponse)
def chat(
    chat_in: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieves relevant manual segments (RAG) and generates the diagnostic response."""
    # 1. Store user query in database chat history
    db.add(ChatHistory(
        user_id=current_user.id,
        conversation_id=chat_in.conversation_id,
        message=chat_in.message,
        is_user=True
    ))

    # 2. Query similarity search on manuals
    matched_chunks = similarity_search(chat_in.message, chat_in.category, db, top_k=4)

    # 3. Generate answer
    ai_result = generate_ai_answer(chat_in.message, matched_chunks, db)

    # 4. Store assistant response in history
    db.add(ChatHistory(
        user_id=current_user.id,
        conversation_id=chat_in.conversation_id,
        message=ai_result["answer"],
        is_user=False
    ))
    db.commit()

    return ai_result

@app.get("/api/chat/history/{conversation_id}")
def get_chat_history(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve chat history logs for a specific conversation session."""
    history = db.query(ChatHistory).filter(
        ChatHistory.user_id == current_user.id,
        ChatHistory.conversation_id == conversation_id
    ).order_by(ChatHistory.timestamp.asc()).all()
    
    return [
        {"id": h.id, "message": h.message, "is_user": h.is_user, "timestamp": h.timestamp}
        for h in history
    ]

@app.delete("/api/chat/history/{conversation_id}")
def clear_chat_history(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete all logs associated with a conversation session."""
    db.query(ChatHistory).filter(
        ChatHistory.user_id == current_user.id,
        ChatHistory.conversation_id == conversation_id
    ).delete()
    db.commit()
    return {"message": "Chat history cleared successfully"}


# ==========================================
# MANUAL MANAGEMENT & RAG INGESTION
# ==========================================

@app.post("/upload-pdf", response_model=ManualResponse)
def upload_pdf(
    file: UploadFile = File(...),
    category: str = Form("Toyota"),
    current_user: User = Depends(RoleChecker(["admin", "manager"])),
    db: Session = Depends(get_db)
):
    """Uploads a PDF manual, parses and indexes it (RAG pipeline) into SQLite embeddings."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF manuals are supported.")

    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(MANUALS_DIR, unique_filename)

    # Save PDF locally
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        # Trigger parsing and chunk embeddings calculations
        manual = process_pdf_and_store(file_path, file.filename, category, db)
        return manual
    except Exception as e:
        # Cleanup file if failed
        if os.path.exists(file_path):
            os.remove(file_path)
        logger.error(f"Failed to process manual upload: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to ingest manual PDF: {str(e)}")

@app.get("/manuals", response_model=List[ManualResponse])
def get_manuals(db: Session = Depends(get_db)):
    """List all available service manuals."""
    return db.query(Manual).order_by(Manual.upload_date.desc()).all()

@app.delete("/manual")
def delete_manual(
    id: int,
    current_user: User = Depends(RoleChecker(["admin"])),
    db: Session = Depends(get_db)
):
    """Deletes a service manual and all its generated chunk embeddings."""
    manual = db.query(Manual).filter(Manual.id == id).first()
    if not manual:
        raise HTTPException(status_code=404, detail="Manual not found.")

    # Remove physical PDF file
    if os.path.exists(manual.file_path):
        try:
            os.remove(manual.file_path)
        except Exception as e:
            logger.error(f"Error deleting physical manual file: {e}")

    # Chunks are deleted automatically due to cascade=all, delete-orphan on the model relations
    db.delete(manual)
    db.commit()
    return {"message": "Manual and vector embeddings deleted successfully."}


# ==========================================
# OCR SCANNERS
# ==========================================

@app.post("/ocr", response_model=OCRResponse)
def run_ocr(
    file: Optional[UploadFile] = File(None),
    camera_snapshot: Optional[str] = Form(None), # Base64 dataURL from webcam snapshot
    db: Session = Depends(get_db)
):
    """Extracts OBD codes or dashboard light alerts from image file/camera snapshot and provides AI analysis."""
    image_path = ""
    unique_id = uuid.uuid4()
    
    if file:
        file_ext = os.path.splitext(file.filename)[1]
        image_path = os.path.join(UPLOADS_DIR, f"ocr_{unique_id}{file_ext}")
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
    elif camera_snapshot:
        try:
            # Handle Base64 snapshot
            header, encoded = camera_snapshot.split(",", 1)
            data = base64.b64decode(encoded)
            image_path = os.path.join(UPLOADS_DIR, f"ocr_{unique_id}.jpg")
            with open(image_path, "wb") as buffer:
                buffer.write(data)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to decode webcam snapshot: {str(e)}")
            
    else:
        raise HTTPException(status_code=400, detail="Image file or camera snapshot is required.")

    try:
        # Run image analysis
        analysis_result = scan_dashboard_image(image_path, db)
        
        # Log to Database
        db.add(OCRLog(
            image_path=image_path,
            ocr_text=analysis_result["detected_text"],
            response_text=analysis_result["explanation"]
        ))
        db.commit()
        
        return analysis_result
    except Exception as e:
        logger.error(f"OCR operation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process image scan: {str(e)}")


# ==========================================
# VOICE ASSISTANT
# ==========================================

@app.post("/voice")
def handle_voice(
    voice_query: str = Form(...),
    category: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    """Processes incoming speech (already transcribed on the frontend) and generates AI response for reading aloud."""
    # 1. Similarity search
    matched_chunks = similarity_search(voice_query, category, db, top_k=3)
    
    # 2. Generate answer
    ai_result = generate_ai_answer(voice_query, matched_chunks, db)
    
    # Clean up the output string to optimize text-to-speech readability (strip markdown characters)
    tts_text = ai_result["answer"]
    # Strip headers
    tts_text = re.sub(r"#+\s*", "", tts_text)
    # Strip bold marks
    tts_text = re.sub(r"\*\*|__", "", tts_text)
    # Strip lists
    tts_text = re.sub(r"-\s*|\d+\.\s*", "", tts_text)
    # Replace alert boxes
    tts_text = re.sub(r">\s*\[!(WARNING|CAUTION|IMPORTANT|NOTE)\]", "", tts_text)
    
    # Keep it reasonably short for voice delivery
    sentences = tts_text.split(". ")
    short_voice_summary = ". ".join(sentences[:4]) + "."

    return {
        "text_response": ai_result["answer"],
        "voice_response": short_voice_summary,
        "confidence_score": ai_result["confidence_score"]
    }


# ==========================================
# VEHICLE DATABASE
# ==========================================

@app.get("/vehicles", response_model=List[VehicleResponse])
def get_vehicles(db: Session = Depends(get_db)):
    """Fetch all vehicles on the shop floor."""
    return db.query(Vehicle).order_by(Vehicle.created_at.desc()).all()

@app.post("/vehicles", response_model=VehicleResponse)
def create_vehicle(vehicle_in: VehicleCreate, db: Session = Depends(get_db)):
    """Add a new vehicle to the service directory."""
    existing = db.query(Vehicle).filter(Vehicle.vin == vehicle_in.vin).first()
    if existing:
        return existing
        
    vehicle = Vehicle(**vehicle_in.dict())
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle

@app.get("/api/vehicles/vin/{vin}")
def lookup_vin(vin: str):
    """Decodes a VIN into manufacturer, model, year details (simulated VIN decoder)."""
    vin_cleaned = vin.upper().strip()
    if len(vin_cleaned) != 17:
        raise HTTPException(status_code=400, detail="Invalid VIN. Must be exactly 17 characters.")
        
    # Standard static decoding map for demo/technician lookup convenience
    wmi = vin_cleaned[:3]
    year_char = vin_cleaned[9]
    
    year_map = {
        'L': 2020, 'M': 2021, 'N': 2022, 'P': 2023, 'R': 2024, 'S': 2025, 'T': 2026
    }
    year = year_map.get(year_char, 2022)
    
    manufacturer = "Honda"
    model = "Civic Sport 2.0L"
    engine = "K20C2"
    fuel_type = "Gasoline"
    
    if wmi.startswith("1YV") or wmi.startswith("4T1"):
        manufacturer = "Toyota"
        model = "Camry Hybrid 2.5L"
        engine = "A25A-FXS"
        fuel_type = "Hybrid"
    elif wmi.startswith("JS1") or wmi.startswith("538"):
        manufacturer = "Suzuki"
        model = "Swift Boosterjet"
        engine = "K14C"
        fuel_type = "Gasoline"
    elif wmi.startswith("KM8") or wmi.startswith("KMH"):
        manufacturer = "Hyundai"
        model = "Ioniq 5 EV"
        engine = "Permanent Magnet Motor"
        fuel_type = "Electric (EV)"
    elif wmi.startswith("MA3"):
        manufacturer = "Suzuki"
        model = "Maruti Swift"
        engine = "K12M"
        fuel_type = "Gasoline"
    elif wmi.startswith("MAL") or wmi.startswith("MA1"):
        manufacturer = "Mahindra"
        model = "XUV700 Ax7"
        engine = "mStallion TGDi"
        fuel_type = "Gasoline"

    return {
        "vin": vin_cleaned,
        "manufacturer": manufacturer,
        "model": f"{manufacturer} {model}",
        "year": year,
        "fuel_type": fuel_type,
        "engine": engine
    }


# ==========================================
# REPAIR REPORT GENERATOR
# ==========================================

@app.post("/generate-report", response_model=ReportResponse)
def generate_report(report_in: ReportCreate, db: Session = Depends(get_db)):
    """Creates a service log entry and builds a styled ReportLab PDF printable layout."""
    # 1. Verify vehicle
    vehicle = db.query(Vehicle).filter(Vehicle.id == report_in.vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found in database.")

    # 2. Build unique report number
    date_str = datetime.datetime.now().strftime("%y%m%d")
    unique_idx = db.query(RepairReport).count() + 1
    report_num = f"REP-{date_str}-{unique_idx:04d}"

    # Convert parts to JSON
    parts_list = [p.dict() for p in report_in.parts_used]
    parts_json = json.dumps(parts_list)

    # 3. Create database report log
    report = RepairReport(
        report_number=report_num,
        customer_name=report_in.customer_name,
        vehicle_id=report_in.vehicle_id,
        complaint=report_in.complaint,
        diagnosis=report_in.diagnosis,
        repair_steps=report_in.repair_steps,
        parts_used=parts_json,
        labour_cost=report_in.labour_cost,
        safety_notes=report_in.safety_notes,
        mechanic_name=report_in.mechanic_name,
        signature_data=report_in.signature_data
    )

    db.add(report)
    db.flush()

    # 4. Generate styled PDF via ReportLab
    report_dict = {
        "report_number": report_num,
        "customer_name": report_in.customer_name,
        "complaint": report_in.complaint,
        "diagnosis": report_in.diagnosis,
        "repair_steps": report_in.repair_steps,
        "parts_used": parts_list,
        "labour_cost": report_in.labour_cost,
        "safety_notes": report_in.safety_notes,
        "mechanic_name": report_in.mechanic_name,
        "signature_data": report_in.signature_data
    }
    
    vehicle_dict = {
        "model": vehicle.model,
        "year": vehicle.year,
        "vin": vehicle.vin,
        "fuel_type": vehicle.fuel_type,
        "mileage": vehicle.mileage
    }

    try:
        pdf_filename = generate_repair_pdf(report_dict, vehicle_dict)
        # Update PDF path
        report.qr_code = f"/reports/{pdf_filename}"
        db.commit()
        db.refresh(report)
        return report
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to generate repair report PDF: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to compile PDF report: {str(e)}")

@app.get("/reports", response_model=List[ReportResponse])
def get_reports(db: Session = Depends(get_db)):
    """Fetch all completed service and diagnostic reports."""
    return db.query(RepairReport).order_by(RepairReport.created_at.desc()).all()


# ==========================================
# SETTINGS & SYSTEM UTILITIES
# ==========================================

@app.get("/api/settings", response_model=List[SettingResponse])
def get_settings(db: Session = Depends(get_db)):
    """List system preferences and API keys."""
    return db.query(Setting).all()

@app.post("/api/settings", response_model=SettingResponse)
def save_setting(setting_in: SettingCreate, db: Session = Depends(get_db)):
    """Save or update a system preference key (e.g. GEMINI_API_KEY)."""
    setting = db.query(Setting).filter(Setting.key_name == setting_in.key_name).first()
    if setting:
        setting.key_value = setting_in.key_value
    else:
        setting = Setting(key_name=setting_in.key_name, key_value=setting_in.key_value)
        db.add(setting)
    db.commit()
    db.refresh(setting)
    return setting


# ==========================================
# ANALYTICS & LOGGING
# ==========================================

@app.get("/api/analytics/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):
    """Calculates active dashboards widgets counters and visual graphs metrics."""
    total_repairs = db.query(RepairReport).count()
    total_vehicles = db.query(Vehicle).count()
    total_manuals = db.query(Manual).count()
    
    # Calculate revenue
    all_reports = db.query(RepairReport).all()
    total_revenue = 0.0
    for r in all_reports:
        labor = r.labour_cost or 0.0
        parts = 0.0
        if r.parts_used:
            try:
                parts_list = json.loads(r.parts_used)
                parts = sum(float(p.get('cost', 0.0)) * int(p.get('quantity', 1)) for p in parts_list)
            except Exception:
                pass
        total_revenue += (labor + parts)

    # Categories breakdown
    categories = db.query(Manual.category).all()
    cat_counts = {}
    for (cat,) in categories:
        cat_counts[cat] = cat_counts.get(cat, 0) + 1

    # Simulated monthly repair distribution (realistic counts for dashboard graphs)
    monthly_stats = [
        {"month": "Jan", "repairs": 4, "revenue": 1200},
        {"month": "Feb", "repairs": 7, "revenue": 2100},
        {"month": "Mar", "repairs": 12, "revenue": 4500},
        {"month": "Apr", "repairs": 18, "revenue": 6200},
        {"month": "May", "repairs": 25, "revenue": 9500},
        {"month": "Jun", "repairs": max(15, total_repairs), "revenue": max(5000, total_revenue)}
    ]

    # Recent repairs
    recent_reports = db.query(RepairReport, Vehicle.model)\
        .join(Vehicle, RepairReport.vehicle_id == Vehicle.id)\
        .order_by(RepairReport.created_at.desc())\
        .limit(5)\
        .all()
        
    recent_list = []
    for r, model in recent_reports:
        recent_list.append({
            "id": r.id,
            "report_number": r.report_number,
            "customer": r.customer_name,
            "vehicle": model,
            "mechanic": r.mechanic_name,
            "date": r.created_at.strftime("%Y-%m-%d"),
            "cost": float(r.labour_cost or 0.0)
        })

    return {
        "stats": {
            "repairs": total_repairs,
            "vehicles": total_vehicles,
            "manuals": total_manuals,
            "revenue": total_revenue
        },
        "manual_categories": cat_counts,
        "monthly_data": monthly_stats,
        "recent_repairs": recent_list
    }
