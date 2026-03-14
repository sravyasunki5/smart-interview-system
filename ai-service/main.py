from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import emotion, speech, nlp

app = FastAPI(title="Smart Interview AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(emotion.router, prefix="/emotion", tags=["Emotion"])
app.include_router(speech.router,  prefix="/speech",  tags=["Speech"])
app.include_router(nlp.router,     prefix="/nlp",     tags=["NLP"])

@app.get("/")
def root():
    return {"message": "AI Service running 🤖"}
