from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import os
import uvicorn

from nlp_engine import analyze_query_premium, get_preview_data

app = FastAPI(title="EarthLens AI Backend")

# Enable CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str

@app.get("/api/health")
def health():
    return {"status": "ok", "engine": "EarthLens AI Premium"}

@app.post("/api/smart-recommend")
def api_smart_recommend(req: QueryRequest):
    print(f"Received query: {req.query}")
    return analyze_query_premium(req.query)

@app.post("/api/analyze")
def api_analyze_alias(req: QueryRequest):
    return analyze_query_premium(req.query)

@app.get("/api/preview/{dataset_id}")
def api_get_preview(dataset_id: str):
    return get_preview_data(dataset_id)

@app.get("/api/data/{dataset_id}")
def api_get_data_alias(dataset_id: str):
    return get_preview_data(dataset_id)

# Serve Frontend static files
# We mount this LAST so it doesn't intercept API calls
frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_path):
    print(f"Mounting frontend from: {frontend_path}")
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
else:
    print(f"Frontend path not found: {frontend_path}")

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8060)

@app.get("/")
def home():
    return {"message": "Backend is working"}

@app.get("/api/health")
def health():
    return {"status": "healthy"}