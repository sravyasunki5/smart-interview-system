from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

FILLER_WORDS = [
    "um", "uh", "like", "you know", "basically", "literally",
    "actually", "so", "right", "okay", "well", "kind of", "sort of",
    "i mean", "you see", "hmm", "err"
]

class SpeechInput(BaseModel):
    transcript: str
    duration_seconds: Optional[float] = 60.0

@router.post("/analyze")
async def analyze_speech(data: SpeechInput):
    text        = data.transcript.lower().strip()
    words       = text.split()
    total_words = len(words)

    if total_words == 0:
        return {
            "fillerWords":    [],
            "speakingSpeed":  0,
            "clarityScore":   0,
            "relevanceScore": 0,
            "suggestions":    ["No speech detected. Please speak clearly into your microphone."]
        }

    # Count filler words
    filler_counts = []
    for filler in FILLER_WORDS:
        count = text.count(filler)
        if count > 0:
            filler_counts.append({"word": filler, "count": count})

    total_fillers = sum(f["count"] for f in filler_counts)

    # Speaking speed: words per minute
    speaking_speed = round((total_words / max(data.duration_seconds, 1)) * 60, 1)

    # Clarity: penalise filler ratio
    filler_ratio  = total_fillers / max(total_words, 1)
    clarity_score = max(0, round(100 - (filler_ratio * 300)))

    # Build improvement suggestions
    suggestions = []
    if speaking_speed > 170:
        suggestions.append("You are speaking too fast. Slow down to 130–150 WPM for clarity.")
    elif speaking_speed < 90:
        suggestions.append("Try to speak more confidently and at a steady pace (130–150 WPM).")
    else:
        suggestions.append("Good speaking pace! You are in the ideal range.")

    if total_fillers > 5:
        top = sorted(filler_counts, key=lambda x: -x["count"])[:3]
        top_words = ", ".join([f'"{f["word"]}"' for f in top])
        suggestions.append(f"Reduce filler words — especially {top_words}. Pause silently instead.")
    elif total_fillers > 0:
        suggestions.append("Minor filler word usage detected. Practice pausing instead of saying 'um' or 'uh'.")

    if clarity_score >= 80:
        suggestions.append("Excellent speech clarity! Keep it up in your real interview.")

    if total_words < 20:
        suggestions.append("Your answer was very short. Try to elaborate with examples and context.")
    elif total_words > 300:
        suggestions.append("Your answer was quite long. Practice being concise — aim for 2–3 key points.")

    return {
        "fillerWords":    filler_counts,
        "speakingSpeed":  speaking_speed,
        "clarityScore":   clarity_score,
        "relevanceScore": 70,  # Default; overridden by NLP evaluate endpoint
        "suggestions":    suggestions
    }
