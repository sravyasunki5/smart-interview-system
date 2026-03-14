import base64
import numpy as np
import cv2
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class FrameInput(BaseModel):
    frame: str  # base64 encoded JPEG image

@router.post("/analyze")
async def analyze_emotion(data: FrameInput):
    try:
        from deepface import DeepFace

        # Decode base64 image
        img_bytes = base64.b64decode(data.frame.split(",")[-1])
        nparr     = np.frombuffer(img_bytes, np.uint8)
        img       = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image data")

        # Analyze with DeepFace
        result   = DeepFace.analyze(img, actions=["emotion"], enforce_detection=False)
        emotions = result[0]["emotion"]

        # Map raw emotions to interview-context labels
        confident_score = emotions.get("happy", 0) + emotions.get("neutral", 0) * 0.5
        nervous_score   = emotions.get("fear", 0) + emotions.get("sad", 0) + emotions.get("disgust", 0)

        if confident_score >= nervous_score and confident_score > 20:
            label      = "confident"
            confidence = round(min(confident_score / 100, 1.0), 2)
        elif nervous_score > 30:
            label      = "nervous"
            confidence = round(min(nervous_score / 100, 1.0), 2)
        else:
            label      = "neutral"
            confidence = round(emotions.get("neutral", 50) / 100, 2)

        return {"emotion": label, "confidence": confidence, "raw": emotions}

    except ImportError:
        # Fallback if DeepFace not installed — return mock data for dev
        import random
        labels = ["confident", "neutral", "nervous"]
        label  = random.choice(labels)
        return {"emotion": label, "confidence": round(random.uniform(0.5, 0.95), 2), "raw": {}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
