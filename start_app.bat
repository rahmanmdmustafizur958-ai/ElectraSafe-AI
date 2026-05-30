@echo off
echo ====================================================
echo      Starting ElectraSafe AI Server
echo ====================================================

echo 1. Installing requirements (this might take a moment if not installed)...
pip install fastapi uvicorn pandas openpyxl rapidfuzz python-multipart

echo.
echo 2. Ensuring database is generated...
python generate_database.py

echo.
echo 3. Opening browser...
start "" "http://127.0.0.1:8000"

echo.
echo 4. Starting the backend server!
echo (Keep this window open while you use the app)
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload

pause
