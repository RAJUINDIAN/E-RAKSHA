
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Initialize E-RAKSHA application
app = FastAPI(
    title="E-RAKSHA API",
    description="Backend API for E-Governance Fraud Detection",
    version="1.0.0",
)

# Connect React frontend with FastAPI backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
