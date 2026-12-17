from pathlib import Path
import fitz  # PyMuPDF
from PIL import Image
import pytesseract


def extract_text_from_file(file_path: str) -> dict:
    """
    Extract text from a PDF or image (JPG/JPEG/PNG).
    Uses PyMuPDF for digital PDFs, and falls back to Tesseract OCR for images or scanned PDFs.
    """
    path = Path(file_path)
    ext = path.suffix.lower()

    if ext == ".pdf":
        doc = fitz.open(path)
        pages = []
        for idx, page in enumerate(doc, start=1):
            text = page.get_text("text").strip()
            method = "pdf_text"
            if not text:
                # Scanned PDF page: render to image and run OCR
                pix = page.get_pixmap(dpi=200)
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                text = pytesseract.image_to_string(img).strip()
                method = "ocr"
            pages.append({"page": idx, "method": method, "text": text})
        doc.close()
        return {"filename": path.name, "file_type": "pdf", "pages": pages}

    if ext in {".jpg", ".jpeg", ".png"}:
        img = Image.open(path)
        text = pytesseract.image_to_string(img).strip()
        return {
            "filename": path.name,
            "file_type": "image",
            "pages": [{"page": 1, "method": "ocr", "text": text}],
        }

    raise ValueError(f"Unsupported file type: {ext}")
