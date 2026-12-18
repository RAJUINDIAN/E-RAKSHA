
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.activity import router as activity_router
from app.api.cyber_fraud import router as cyber_fraud_router
from app.api.apriori import router as apriori_router
from app.database.init_db import create_tables
# Initialize E-RAKSHA application
app = FastAPI(
    
    title="E-RAKSHA API",
    description="Backend API for E-Governance Fraud Detection",
    version="1.0.0",
)

@app.on_event("startup")
def startup_event():
    create_tables()
# Connect React frontend with FastAPI backend
app.add_middleware(
    CORSMiddleware,
    
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://e-raksha-wheat.vercel.app",
],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(activity_router)
app.include_router(cyber_fraud_router)
app.include_router(apriori_router)
# Main API route
@app.get("/")
def home():
    return {
        "project": "E-RAKSHA",
        "message": "Welcome to E-RAKSHA Backend",
        "status": "Running",
    }


# Backend health-check API
@app.get("/api/health")
def health_check():
    return {
        "project": "E-RAKSHA",
        "backend": "FastAPI",
        "status": "Healthy",
    }


# API information
@app.get("/api/info")
def api_info():
    return {
        "project_name": "E-RAKSHA",
        "purpose": "E-Governance Fraud Detection",
        "algorithm": "Apriori",
        "framework": "FastAPI",
    }
