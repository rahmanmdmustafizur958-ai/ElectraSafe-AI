# ⚡ ElectraSafe AI

ElectraSafe AI is a premium diagnostic chatbot and smart electrical fault detector. It helps users safely diagnose issues with household appliances using an intelligent RAG (Retrieval-Augmented Generation) backend.

## Features

- **Smart Diagnostics:** Ask questions about appliance faults and receive AI-driven solutions powered by a custom RAG Database.
- **Device Vault:** Save and replay previous diagnostic sessions.
- **Component Scanner:** Simulate scanning hardware components for instant identification.
- **Emergency Protocol:** One-click emergency guidance for high-risk electrical situations.
- **Voice Mode:** Speak your queries and get instant transcriptions to diagnose hands-free.
- **Component ID & Parts Linking:** Identifies specific parts and provides direct links to purchase replacements.

## Technologies Used

- **Frontend:** Vanilla JavaScript, HTML5, and CSS3 with a beautiful, responsive, and modern UI.
- **Backend:** FastAPI (Python) serving a RAG engine.
- **Data Processing:** Pandas and RapidFuzz for fuzzy matching and dataset retrieval.
- **Authentication:** Simulated Google Sign-In with local profile persistence.

## Getting Started

### Prerequisites

- Python 3.8+
- Modern Web Browser (Chrome, Firefox, Edge, Safari)

### Installation

1. Install the required Python dependencies:
   ```bash
   pip install fastapi uvicorn pandas openpyxl rapidfuzz python-multipart
   ```
2. Generate the RAG Database (if not already present):
   ```bash
   python generate_database.py
   ```

### Running the App

Run the application using the included startup script:
```bash
start_app.bat
```
Or start the backend server manually:
```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
Then navigate to `http://127.0.0.1:8000` in your web browser.

## Disclaimer

This application is designed for educational and preliminary diagnostic purposes only. Always consult a certified electrician or professional technician for high-risk electrical repairs.
**Lead Diagnostic Engineer for Consumer Electronics**

An AI-powered diagnostic chatbot specializing in troubleshooting Samsung, LG, Haier, Sony, Panasonic, Philips, TCL, and Hisense products. Built with a RAG (Retrieval-Augmented Generation) engine over a 2,240+ entry fault database.

## Features

- **8 Brand Support**: Samsung, LG, Haier, Sony, Panasonic, Philips, TCL, Hisense
- **8 Product Categories**: TV, Washing Machine, Refrigerator, AC, Microwave, Sound System, Vacuum, Kettle
- **Smart RAG Search**: TF-IDF + fuzzy matching for accurate symptom matching
- **Safety Warnings**: Critical alerts for high-risk electrical faults
- **Premium Dark UI**: Glassmorphism design with micro-animations

## Quick Start

```bash
# 1. Install dependencies
pip install fastapi uvicorn pandas openpyxl rapidfuzz python-multipart

# 2. Generate the database (if not present)
python generate_database.py

# 3. Start the server
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload

# 4. Open http://127.0.0.1:8000 in your browser
```

## Project Structure

```
ElectraSafe AI/
  backend/
    main.py          # FastAPI server + static file serving
    rag_engine.py    # RAG search engine (TF-IDF + fuzzy matching)
    requirements.txt
  frontend/
    index.html       # Chat interface
    styles.css       # Dark-mode glassmorphism design
    app.js           # Client-side chat logic
  generate_database.py
  Smart_Electrical_Fault_Detector_RAG_Database.xlsx
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/brands` | List supported brands |
| GET | `/api/models?brand=Samsung` | Models for a brand |
| GET | `/api/stats` | Database statistics |
| POST | `/api/diagnose` | Diagnose a fault |

## How It Works

1. User selects a **brand** (mandatory) and optionally a **model number**
2. User describes the fault symptom in natural language
3. The RAG engine searches the database using fuzzy matching + TF-IDF
4. Top 3 matching diagnoses are returned with safety warnings, components, and solutions
