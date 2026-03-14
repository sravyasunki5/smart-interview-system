# Smart Interview System — Setup Guide

## Project Structure

```
smart-interview-system/
├── backend/          Node.js + Express API (port 5000)
├── frontend/         React + Vite UI (port 5173)
└── ai-service/       FastAPI AI service (port 8000)
```

---

## Step 1 — Prerequisites

- Node.js 18+
- Python 3.10+
- A free MongoDB Atlas account → https://cloud.mongodb.com
- A free RapidAPI account for Judge0 → https://rapidapi.com/judge0-official/api/judge0-ce

---

## Step 2 — MongoDB Atlas setup

1. Create a free cluster on MongoDB Atlas
2. Create a database user (remember the username & password)
3. Whitelist your IP (or use 0.0.0.0/0 for development)
4. Click "Connect" → "Drivers" → copy the connection string
5. Replace `<user>` and `<password>` in `backend/.env` → `MONGO_URI`

---

## Step 3 — Judge0 API key (for code runner)

1. Go to https://rapidapi.com/judge0-official/api/judge0-ce
2. Subscribe to the free plan
3. Copy your `X-RapidAPI-Key`
4. Paste it into `backend/.env` → `JUDGE0_API_KEY`

> Without this key the code editor still works but Run/Submit buttons will show an error message.

---

## Step 4 — Backend

```bash
cd backend
npm install
# Edit .env — set MONGO_URI, JWT_SECRET, JUDGE0_API_KEY
npm run dev
# → Running on http://localhost:5000
```

---

## Step 5 — AI Service

```bash
cd ai-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# → Running on http://localhost:8000
```

**Optional — enable real emotion detection:**
```bash
pip install deepface tensorflow
```
Without it the service uses a random fallback (confident / neutral / nervous).

**Optional — enable semantic NLP scoring:**
```bash
pip install sentence-transformers torch
```
Without it the service uses keyword-overlap scoring.

---

## Step 6 — Frontend

```bash
cd frontend
npm install
npm run dev
# → Running on http://localhost:5173
```

---

## All three terminals running?

Open http://localhost:5173, register an account, and start interviewing!

---

## Environment variables reference

### backend/.env
| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Any long random string for signing tokens |
| `AI_SERVICE_URL` | URL of the Python AI service (default: http://localhost:8000) |
| `FRONTEND_URL` | For CORS (default: http://localhost:5173) |
| `JUDGE0_API_URL` | Judge0 base URL (keep as-is) |
| `JUDGE0_API_KEY` | Your RapidAPI key for Judge0 |

### frontend/.env
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |
| `VITE_AI_URL` | AI service base URL (not used directly, proxied via backend) |

---

## API Routes

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Code Interview
| Method | Route | Description |
|---|---|---|
| GET | `/api/code/questions` | List all DSA questions |
| POST | `/api/code/run` | Execute code via Judge0 |
| POST | `/api/code/submit` | Run all test cases, save score |

### Video Interview / Sessions
| Method | Route | Description |
|---|---|---|
| POST | `/api/session` | Start a new session |
| PUT | `/api/session/:id/end` | End a session |
| POST | `/api/session/emotion/analyze` | Analyze webcam frame |
| POST | `/api/session/speech/analyze` | Analyze transcript |
| POST | `/api/nlp/evaluate` | Evaluate answer quality |

### Reports
| Method | Route | Description |
|---|---|---|
| GET | `/api/report/dashboard` | Aggregated user stats |
