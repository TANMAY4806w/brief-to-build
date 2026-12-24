"""
Audio & Voice Transcription Service (AssemblyAI).
Validates audio file extension, non-empty content, and max file size (25 MB).
"""

import os
from typing import Optional, Set, Tuple

ALLOWED_AUDIO_EXTENSIONS: Set[str] = {".mp3", ".wav", ".m4a", ".webm"}
MAX_AUDIO_BYTES: int = 25 * 1024 * 1024  # 25 MB


def validate_audio_upload(filename: Optional[str], size_bytes: int) -> Optional[str]:
    """Returns an error message if invalid, or None if valid."""
    if not filename:
        return "Uploaded audio file must have a valid filename."
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        allowed = ", ".join(sorted(ALLOWED_AUDIO_EXTENSIONS))
        return f"Unsupported audio format '{ext}'. Allowed formats: {allowed}."
    if size_bytes <= 0:
        return "Uploaded audio file is empty."
    if size_bytes > MAX_AUDIO_BYTES:
        return f"Audio file exceeds maximum allowed size of {MAX_AUDIO_BYTES // (1024 * 1024)} MB."
    return None


def transcribe_client_audio(
    audio_file_path: str,
    api_key: Optional[str] = None,
) -> Tuple[bool, str]:
    """
    Transcribes audio using AssemblyAI SDK.
    Returns (success: bool, transcript_or_error: str).
    """
    if not os.path.exists(audio_file_path):
        return False, "Audio file not found."

    key = api_key or os.getenv("ASSEMBLYAI_API_KEY")
    if not key:
        return False, "AssemblyAI API key not configured."

    try:
        import assemblyai as aai

        aai.settings.api_key = key
        transcriber = aai.Transcriber()
        transcript = transcriber.transcribe(audio_file_path)

        if transcript.status == aai.TranscriptStatus.error:
            return False, f"Transcription error: {transcript.error}"

        return True, transcript.text or ""
    except Exception as exc:
        return False, f"Failed to transcribe audio: {str(exc)}"
