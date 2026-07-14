# 🚗 Vehicle AI OS - Premium Service & Diagnostics Assistant

An enterprise-grade, AI-powered diagnostic and service copilot for automotive workshops. It leverages **Retrieval-Augmented Generation (RAG)** to parse vehicle manuals, provides **OCR dashboard warning & OBD code scanning**, enables **hands-free voice commands**, and **automates printable PDF repair reports**.

Designed with an ultra-premium, dark glassmorphic user interface inspired by Apple Vision Pro, Tesla HUDs, and SpaceX Mission Control.

---

## 🛠️ Technical Stack

* **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion
* **Backend**: FastAPI (Python), Uvicorn Reloader, SQLite (SQLAlchemy ORM)
* **PDF Compiler**: ReportLab (Vector invoice drawing, signature coordinates parser)
* **AI Pipelines**: Google Gemini API, OpenAI GPT-4, Numpy Cosine Similarity vectors calculations

---

## 📊 Database Entity-Relationship (ER) Diagram

Below is the database structure modeled using SQLite and SQLAlchemy:

```mermaid
erDiagram
    USER {
        int id PK
        string email UK
        string password_hash
        string full_name
        string role "admin | manager | technician"
        datetime created_at
    }
    VEHICLE {
        int id PK
        string vin UK
        string model
        int year
        string fuel_type
        string engine
        int mileage
        string owner_name
        datetime created_at
    }
    MANUAL {
        int id PK
        string filename
        string filepath
        string category
        datetime created_at
    }
    MANUAL_CHUNK {
        int id PK
        int manual_id FK
        int page_number
        string chunk_text
        string embedding_json "384-dim or API vector"
        datetime created_at
    }
    SETTING {
        int id PK
        string key_name UK "GEMINI_API_KEY | OPENAI_API_KEY"
        string key_value
        datetime created_at
    }
    REPORT {
        int id PK
        string report_number UK
        string customer_name
        string vehicle_model
        string vin
        string complaint
        string diagnosis
        int labor_hours
        int labor_rate
        string parts_used "JSON serialized list"
        float total_cost
        string qr_code "filepath / link"
        string signature_image "base64 coordinate stroke data"
        datetime created_at
    }

    MANUAL ||--o{ MANUAL_CHUNK : "indexes into"
```

---

## 🔄 Core Workflows

### 1. RAG Manual Retrieval Pipeline
This sequence maps how uploaded PDF manuals are chunked, embedded, and queried:

```mermaid
flowchart TD
    A[Upload PDF Service Manual] --> B[FastAPI PDF Reader Extraction]
    B --> C[Segment into ~150 Word Chunks]
    C --> D{API Keys Configured?}
    D -- Yes --> E[Query Gemini/OpenAI API Embeddings]
    D -- No --> F[Local SentenceTransformer Embeddings]
    E --> G[Save Chunk & Embedding Coordinates to SQLite]
    F --> G
    H[Technician Queries AI Chat] --> I[Generate Query Embedding]
    I --> J[Numpy Cosine Similarity search over SQLite]
    J --> K[Retrieve Top-K Context Chunks]
    K --> L[Generate AI Answer with Page Citations]
    L --> M[Render Chat Bubble with Citations Details]
```

### 2. Multi-Mode OCR HUD Warning Scanner
This flowchart illustrates the OCR visual scanner pipeline:

```mermaid
flowchart TD
    A[Capture Webcam Snapshot or Upload Image] --> B{Gemini API Key Active?}
    B -- Yes --> C[Query Gemini 1.5 Flash Multimodal Vision API]
    B -- No --> D[Local Filename and Image Character Scan]
    C --> E[Extract Fault Code & Hazard Severity]
    D --> F[Match Regex Pre-Mapped Rules]
    E --> G[Generate 5-Step Repair Roadmap Checklist]
    F --> G
    G --> H[Render HUD Scanner Result on Cockpit Screen]
```

### 3. Automated Invoice PDF Compiler
The invoice PDF generation workflow:

```mermaid
flowchart TD
    A[Technician Enters Labor Hours & Rates] --> B[Build Parts Ledger List]
    B --> C[Write Customer Digital Signature Coordinates on Canvas]
    C --> D[Compile Document using ReportLab Engine]
    D --> E[Embed Verification QR Code]
    E --> F[Generate File Output inside reports/ Folder]
    F --> G[Direct Client Download and Print triggers]
```

---

## 🚀 Key Features

| Icon | Feature Name | Description |
| :---: | :--- | :--- |
| 🤖 | **Semantic RAG Search** | Index PDFs into local database vectors for similarity matching. |
| 📷 | **OCR HUD Scanner** | Scan warning lights and OBD codes via camera or Webcam. |
| 🎙️ | **Voice AI Copilot** | Continuous hands-free voice command with Speech-to-Text. |
| 🔧 | **Interactive AR Blueprint** | Clickable engine bay locations with required tools & safety logs. |
| 📑 | **Invoice PDF Compiler** | Collect labor costs, parts inventory, and digital signature lines. |
| 📊 | **Command Center** | Live server telemetry dials monitoring CPU/RAM workloads. |
| 🔑 | **Biometric Bypass** | Fingerprint and Face ID mock authentication bypass. |

---

## 🔑 Default Credentials (Seeded)

The SQLite database seeds default user roles during backend startup:

* **Lead Technician Portal**:
  * **Email**: `tech@vehicleai.com`
  * **Password**: `Tech123!`
* **Service Manager Portal**:
  * **Email**: `manager@vehicleai.com`
  * **Password**: `Manager123!`
* **System Administrator Portal**:
  * **Email**: `admin@vehicleai.com`
  * **Password**: `Admin123!`

---

## 💻 Installation & Setup

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd vehicle-ai/backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\Activate.ps1
   # Mac/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run validation checks and launch the server:
   ```bash
   python verify.py
   python run.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd vehicle-ai/frontend
   ```
2. Install Node packages:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Boot the Vite local compiler:
   ```bash
   npm run dev
   ```
   *Access the OS cockpit dashboard on `http://localhost:3000`.*
