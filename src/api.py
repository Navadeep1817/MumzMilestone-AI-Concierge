from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from src.engine import MumzEngine, MilestoneResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="MumzMilestone Guide API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engine safely
engine = None
try:
    engine = MumzEngine("data/products.json", "data/parenting_kb.md")
except Exception as e:
    logger.error(f"Failed to initialize MumzEngine: {e}")

class QueryRequest(BaseModel):
    query: str
    intent: str = "concierge"

@app.post("/ask", response_model=MilestoneResponse)
async def ask_concierge(request: QueryRequest):
    logger.info(f"Received query: {request.query} with intent: {request.intent}")
    if engine is None:
        logger.error("Engine not initialized. Check API key.")
        raise HTTPException(status_code=503, detail="AI Engine not initialized. Please check backend logs and .env file.")
    
    try:
        response = engine.get_response(request.query, intent=request.intent)
        return response
    except Exception as e:
        logger.error(f"Error in ask_concierge: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
