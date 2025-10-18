from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import router as api_router

app = FastAPI(title="Perplexity Memory Service")

# Configure CORS to allow requests from React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include your API router with prefix '/api'
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Perplexity Memory Service API is running."}
