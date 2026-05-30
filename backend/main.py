"""ElectraSafe AI — FastAPI Backend serving RAG diagnostics and static frontend."""

import re
import urllib.parse
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from .rag_engine import RAGEngine

# ── App Setup ───────────────────────────────────────────────────────────

app = FastAPI(
    title="ElectraSafe AI",
    description="Consumer Electronics Diagnostic Chatbot API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load RAG Engine ─────────────────────────────────────────────────────

engine: RAGEngine | None = None

@app.on_event("startup")
def startup():
    global engine
    db_path = Path(__file__).parent.parent / "Smart_Electrical_Fault_Detector_RAG_Database.xlsx"
    engine = RAGEngine(str(db_path))
    print(f"[OK] ElectraSafe AI loaded {engine.get_stats()['total_entries']} entries")

# ── Helpers ─────────────────────────────────────────────────────────────

def _component_slug(name: str) -> str:
    """Generate a URL-safe slug from a component name, e.g. 'LED Backlight Array' -> 'led-backlight-array'."""
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug

def _parts_link(brand: str, component: str) -> str:
    """Generate a Google Shopping search URL for a replacement part."""
    query = f"{brand} {component} replacement part"
    return f"https://www.google.com/search?tbm=shop&q={urllib.parse.quote_plus(query)}"

# ── Request Models ──────────────────────────────────────────────────────

class DiagnoseRequest(BaseModel):
    brand: str
    symptom: str
    model: str | None = None

# ── API Endpoints ───────────────────────────────────────────────────────

@app.get("/api/brands")
def get_brands():
    """Return list of supported brands."""
    return {"brands": engine.get_brands()}

@app.get("/api/models")
def get_models(brand: str):
    """Return models for a specific brand."""
    return {"models": engine.get_models(brand)}

@app.get("/api/categories")
def get_categories():
    """Return list of product categories."""
    return {"categories": engine.get_categories()}

@app.get("/api/stats")
def get_stats():
    """Return database statistics."""
    return engine.get_stats()

@app.post("/api/diagnose")
def diagnose(req: DiagnoseRequest):
    """Diagnose a fault based on brand, symptom, and optional model."""
    if not req.brand or not req.symptom:
        raise HTTPException(status_code=400, detail="Brand and symptom are required.")

    results = engine.search(
        brand=req.brand,
        symptom=req.symptom,
        model=req.model,
        top_k=3,
    )

    if not results:
        return {
            "found": False,
            "message": f"No matching faults found for {req.brand}. Try rephrasing your symptom description.",
            "results": [],
        }

    # Format response with safety check, component IDs, and parts links
    formatted = []
    for r in results:
        component_name = r["component"]
        entry = {
            "brand": r["brand"],
            "model": r["model"],
            "category": r["category"],
            "symptom": r["symptom"],
            "component": component_name,
            "component_id": _component_slug(component_name),
            "parts_link": _parts_link(r["brand"], component_name),
            "solution": r["solution"],
            "safety_level": r["safety_level"],
            "confidence": r["confidence"],
            "match_score": r["match_score"],
        }
        if r["safety_level"] == "High Risk":
            entry["safety_warning"] = (
                "⚠️ CRITICAL SAFETY WARNING: UNPLUG THE DEVICE IMMEDIATELY. "
                "HIGH RISK OF ELECTRICAL SHOCK/FIRE."
            )
        formatted.append(entry)

    return {
        "found": True,
        "count": len(formatted),
        "results": formatted,
    }

# ── Serve Frontend ──────────────────────────────────────────────────────

frontend_dir = Path(__file__).parent.parent / "frontend"
if frontend_dir.exists():
    app.mount("/assets", StaticFiles(directory=str(frontend_dir / "assets")), name="assets")

    @app.get("/")
    def serve_index():
        return FileResponse(str(frontend_dir / "index.html"))

    @app.get("/styles.css")
    def serve_css():
        return FileResponse(str(frontend_dir / "styles.css"), media_type="text/css")

    @app.get("/app.js")
    def serve_js():
        return FileResponse(str(frontend_dir / "app.js"), media_type="application/javascript")
