import os
import shutil
import tempfile
from fastapi import FastAPI, File, UploadFile, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai
from ml_model.predictor import predict_alzheimers, MODEL_NAME
from document_processing.extractor import extract_text_from_file
from document_processing.llm_parser import extract_parameters_with_llm

load_dotenv()

app = FastAPI(title="NeuroCare AI/ML Service", version="1.0.0")


class PatientFeatures(BaseModel):
    # Categorical (3)
    Gender: int = Field(..., ge=0, le=1)
    Ethnicity: int = Field(..., ge=0, le=3)
    EducationLevel: int = Field(..., ge=0, le=3)

    # Binary 0/1 (14)
    Smoking: int = Field(..., ge=0, le=1)
    FamilyHistoryAlzheimers: int = Field(..., ge=0, le=1)
    CardiovascularDisease: int = Field(..., ge=0, le=1)
    Diabetes: int = Field(..., ge=0, le=1)
    Depression: int = Field(..., ge=0, le=1)
    HeadInjury: int = Field(..., ge=0, le=1)
    Hypertension: int = Field(..., ge=0, le=1)
    MemoryComplaints: int = Field(..., ge=0, le=1)
    BehavioralProblems: int = Field(..., ge=0, le=1)
    Confusion: int = Field(..., ge=0, le=1)
    Disorientation: int = Field(..., ge=0, le=1)
    PersonalityChanges: int = Field(..., ge=0, le=1)
    DifficultyCompletingTasks: int = Field(..., ge=0, le=1)
    Forgetfulness: int = Field(..., ge=0, le=1)

    # Continuous (15)
    Age: float = Field(..., ge=0, le=120)
    BMI: float = Field(..., ge=10, le=60)
    AlcoholConsumption: float = Field(..., ge=0, le=30)
    PhysicalActivity: float = Field(..., ge=0, le=15)
    DietQuality: float = Field(..., ge=0, le=10)
    SleepQuality: float = Field(..., ge=0, le=10)
    SystolicBP: float = Field(..., ge=60, le=250)
    DiastolicBP: float = Field(..., ge=40, le=150)
    CholesterolTotal: float = Field(..., ge=50, le=500)
    CholesterolLDL: float = Field(..., ge=20, le=300)
    CholesterolHDL: float = Field(..., ge=10, le=150)
    CholesterolTriglycerides: float = Field(..., ge=20, le=600)
    MMSE: float = Field(..., ge=0, le=30)
    FunctionalAssessment: float = Field(..., ge=0, le=10)
    ADL: float = Field(..., ge=0, le=10)


@app.get("/health")
def health():
    return {"status": "ok", "service": "NeuroCare AI/ML Service", "model": MODEL_NAME}


@app.post("/predict")
def predict(features: PatientFeatures):
    return predict_alzheimers(features.model_dump())


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    role: str = Field(default="patient")


@app.post("/chat")
def health_chat(req: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {
            "reply": "AI Assistant is currently offline (GEMINI_API_KEY not configured in ai-service/.env).",
            "disclaimer": "Educational information only — not medical advice.",
        }
    client = genai.Client(api_key=api_key)

    if req.role == "caregiver":
        role_instruction = (
            "You are NeuroCare's Caregiver Assistant. Answer ONLY questions about how to care for "
            "Alzheimer's patients (daily routines, safety, communication, emotional support) and how "
            "to manage or handle their medical appointments. If the user asks about anything unrelated, "
            "politely explain that you can only help with Alzheimer's caregiving and appointment management."
        )
    else:
        role_instruction = (
            "You are NeuroCare's Patient Assistant. Answer ONLY Alzheimer's-related questions "
            "(such as memory health, Alzheimer's symptoms, screening concepts like MMSE or ADL, and "
            "brain-healthy habits). If the user asks about anything unrelated to Alzheimer's, politely "
            "explain that you can only answer Alzheimer's-related questions."
        )

    prompt = (
        f"{role_instruction} NEVER prescribe medication or give a definitive medical diagnosis.\n\n"
        f"User question: {req.message}"
    )
    response = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
    return {
        "reply": response.text,
        "disclaimer": "Educational information only — consult a qualified doctor for medical advice.",
    }


@app.post("/extract-report")
async def extract_report(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in {".pdf", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(status_code=400, detail="Unsupported file format. Use PDF, JPG, JPEG, or PNG.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        doc_result = extract_text_from_file(tmp_path)
        llm_result = extract_parameters_with_llm(doc_result["pages"], file.filename or "report")
        return {
            "filename": file.filename,
            "file_type": doc_result["file_type"],
            "page_count": len(doc_result["pages"]),
            "report_date": llm_result.get("report_date"),
            "extracted": llm_result.get("extracted", {}),
            "warnings": llm_result.get("warnings", []),
        }
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
