# NeuroCare – AI-Powered Alzheimer's Screening & Patient Monitoring Platform

> **Disclaimer:** NeuroCare is an educational and research platform. It does **not** diagnose Alzheimer's disease or replace a qualified medical professional.

## Architecture
- **`frontend/`**: React + Vite + Tailwind CSS + Recharts + Lucide React
- **`backend/`**: Node.js + Express + MongoDB (Mongoose) + JWT + Multer
- **`ai-service/`**: Python + FastAPI + Scikit-learn (`1.9.0`) + PyMuPDF + Tesseract OCR + Gemini API
- **Existing ML Model**: `alzheimers_selected_model.joblib` (`Random Forest - full`, 32 base inputs → 7 engineered features → 39 model inputs, threshold `0.5533`)

## Running Locally (Windows, 8 GB RAM Optimized)

### 1. AI/ML Service (`ai-service/`)
```powershell
cd D:\NuroCare\ai-service
.\.venv\Scripts\uvicorn.exe main:app --port 8000
```
*(Optional: add `GEMINI_API_KEY=...` to `ai-service/.env` for live LLM report extraction & chat.)*

### 2. Backend (`backend/`)
```powershell
$env:Path = "D:\nodejs;$env:Path"
cd D:\NuroCare\backend
npm run dev
```

### 3. Frontend (`frontend/`)
```powershell
$env:Path = "D:\nodejs;$env:Path"
cd D:\NuroCare\frontend
npm run dev
```
