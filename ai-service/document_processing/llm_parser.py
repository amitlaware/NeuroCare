import json
import os
from google import genai

BASE_FEATURE_LIST = [
    "Age", "Gender", "Ethnicity", "EducationLevel", "BMI", "Smoking",
    "AlcoholConsumption", "PhysicalActivity", "DietQuality", "SleepQuality",
    "FamilyHistoryAlzheimers", "CardiovascularDisease", "Diabetes", "Depression",
    "HeadInjury", "Hypertension", "SystolicBP", "DiastolicBP",
    "CholesterolTotal", "CholesterolLDL", "CholesterolHDL", "CholesterolTriglycerides",
    "MMSE", "FunctionalAssessment", "MemoryComplaints", "BehavioralProblems",
    "ADL", "Confusion", "Disorientation", "PersonalityChanges",
    "DifficultyCompletingTasks", "Forgetfulness",
]


def extract_parameters_with_llm(pages: list[dict], filename: str) -> dict:
    """
    Use Gemini API to extract only explicitly stated medical parameters from report text.
    Never guesses or fills in missing values.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {
            "extracted": {},
            "report_date": None,
            "warnings": ["GEMINI_API_KEY is not set in ai-service/.env; skipping LLM extraction."],
        }

    combined_text = "\n\n".join(
        f"[Page {p['page']}]\n{p['text']}" for p in pages if p.get("text")
    )
    if not combined_text.strip():
        return {
            "extracted": {},
            "report_date": None,
            "warnings": ["No readable text found in the uploaded document."],
        }

    prompt = f"""
You are a medical document parser. Extract ONLY the parameters explicitly stated in the text below.
Target parameter names: {", ".join(BASE_FEATURE_LIST)}

Rules:
1. NEVER guess, infer, or default missing values to 0. If a parameter is not explicitly present, omit it.
2. Preserve the original value, unit, page number, and confidence ("high", "medium", "low").
3. For binary flags (e.g. Diabetes, Hypertension, Smoking), use 1 if explicitly present/positive, 0 if explicitly absent/negative.
4. Return valid JSON ONLY with this exact structure:
{{
  "report_date": "YYYY-MM-DD or null",
  "extracted": {{
    "<ParameterName>": {{
      "value": <number>,
      "unit": "<string or null>",
      "page": <int>,
      "source_document": "{filename}",
      "confidence": "high|medium|low"
    }}
  }}
}}

Document Text:
{combined_text[:12000]}
"""

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config={"response_mime_type": "application/json"},
    )

    try:
        parsed = json.loads(response.text)
    except json.JSONDecodeError:
        parsed = {"extracted": {}, "report_date": None, "warnings": ["LLM returned invalid JSON."]}

    return parsed
