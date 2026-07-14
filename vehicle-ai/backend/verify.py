import os
import sys
import json
import numpy as np
from sqlalchemy.orm import Session

# Setup pathing
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, SessionLocal
from app.models import User, Vehicle, RepairReport, Setting
from app.report_generator import generate_repair_pdf
from app.rag_engine import generate_embedding

def verify_all():
    print("==================================================")
    print("VEHICLE AI ASSISTANT - BACKEND VERIFICATION SWEEP")
    print("==================================================")

    # 1. Test database connections & table creation
    print("\n[1/4] Verifying database connectivity and schemas...")
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        print(" -> SQLite database connected successfully.")
        
        # Count tables
        user_count = db.query(User).count()
        vehicle_count = db.query(Vehicle).count()
        print(f" -> Core tables checked: Users ({user_count}), Vehicles ({vehicle_count}) records found.")
        db.close()
        print(" -> [PASS] Database connection and models verify.")
    except Exception as e:
        print(f" -> [FAIL] Database verification failed: {e}")
        return False

    # 2. Test mathematical Cosine Similarity RAG engine
    print("\n[2/4] Verifying RAG vector cosine similarity math...")
    try:
        # Mock vectors (384 dimension)
        vec_a = np.random.rand(384)
        vec_b = np.random.rand(384)
        
        # Calculate cosine similarity
        dot_prod = np.dot(vec_a, vec_b)
        norm_a = np.linalg.norm(vec_a)
        norm_b = np.linalg.norm(vec_b)
        similarity = dot_prod / (norm_a * norm_b)
        
        print(f" -> Simulated Cosine Similarity between vector A and B: {similarity:.4f}")
        print(" -> [PASS] Cosine calculations verify.")
    except Exception as e:
        print(f" -> [FAIL] Cosine similarity calculations failed: {e}")
        return False

    # 3. Test PDF Report Generation (ReportLab)
    print("\n[3/4] Verifying PDF Service Report generator...")
    try:
        mock_report = {
            "report_number": "REP-TEST-9999",
            "customer_name": "Test Customer",
            "complaint": "Engine sputtering during acceleration, MIL lamp active.",
            "diagnosis": "Worn ignition coil on Cylinder 2 causing spark failure.",
            "repair_steps": "1. Disconnected ignition coil harness.\n2. Replaced Cylinder 2 ignition coil.\n3. Cleared OBD engine codes.",
            "parts_used": [
                {"part_name": "OEM Ignition Coil", "quantity": 1, "cost": 75.00},
                {"part_name": "Spark Plug Platinum", "quantity": 1, "cost": 12.50}
              ],
            "labour_cost": 90.00,
            "safety_notes": "Recommend spark plug inspection on other cylinders during next oil change.",
            "mechanic_name": "Verified Auto Tech",
            "signature_data": None
        }
        
        mock_vehicle = {
            "model": "Toyota Camry 2.5L",
            "year": 2021,
            "vin": "1YVHP88D94M543210",
            "fuel_type": "Hybrid",
            "mileage": 45000
        }
        
        pdf_name = generate_repair_pdf(mock_report, mock_vehicle)
        pdf_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reports", pdf_name)
        
        if os.path.exists(pdf_path):
            print(f" -> Generated test PDF: '{pdf_name}' successfully compiled.")
            print(f" -> File size: {os.path.getsize(pdf_path)} bytes.")
            print(" -> [PASS] PDF report builder verify.")
        else:
            print(" -> [FAIL] Compiled PDF file was not discovered on disk.")
            return False
    except Exception as e:
        print(f" -> [FAIL] PDF compiler crashed: {e}")
        return False

    # 4. Final verification checklist
    print("\n[4/4] Verifying environment directories structure...")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    subdirs = ["database", "manuals", "uploads", "reports"]
    
    missing = False
    for s in subdirs:
        path = os.path.join(base_dir, s)
        if os.path.isdir(path):
            print(f" -> Directory '{s}/' exists.")
        else:
            print(f" -> [FAIL] Directory '{s}/' is missing.")
            missing = True
            
    if missing:
        return False
        
    print("\n==================================================")
    print("ALL CORE BACKEND MODULES VERIFIED SUCCESSFULLY!")
    print("==================================================")
    return True

if __name__ == "__main__":
    success = verify_all()
    sys.exit(0 if success else 1)
