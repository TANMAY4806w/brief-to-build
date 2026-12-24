"""Audio & voice intake transcription endpoint."""

import os
import tempfile
from fastapi import APIRouter, File, HTTPException, UploadFile
from app.services.audio_transcriber import (
    transcribe_client_audio,
    validate_audio_upload,
)

router = APIRouter(prefix="/api/intake", tags=["Intake"])


@router.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    """Transcribes an uploaded audio recording (.mp3, .wav, .m4a, .webm) via AssemblyAI."""
    content = await file.read()
    validation_error = validate_audio_upload(file.filename, len(content))
    if validation_error:
        status_code = 413 if "exceeds maximum" in validation_error else 400
        raise HTTPException(status_code=status_code, detail=validation_error)

    suffix = os.path.splitext(file.filename or "audio.mp3")[1] or ".mp3"
    tmp_path = ""
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(content)
            tmp_path = tmp.name

        success, result = transcribe_client_audio(tmp_path)
        if not success:
            raise HTTPException(status_code=400, detail=result)

        return {
            "transcript": result,
            "filename": file.filename,
            "size_bytes": len(content),
        }
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass
