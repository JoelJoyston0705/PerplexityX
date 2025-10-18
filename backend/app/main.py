# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import router as api_router

app = FastAPI(title="Perplexity Memory Service")

# Allow your Vite dev origin(s)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API mounted at /api -> /api/login, /api/query, /api/reset
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Perplexity Memory Service API is running."}
