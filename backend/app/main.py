from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import clustering

app = FastAPI(
    title="Customer Segmentation API",
    description="Advanced ML-powered customer segmentation",
    version="2.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(clustering.router, prefix="/api", tags=["clustering"])

@app.get("/")
async def root():
    return {
        "message": "🚀 Customer Segmentation API is running!",
        "version": "2.0.0",
        "endpoints": {
            "clustering": "/api/upload-and-cluster",
            "docs": "/docs"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "customer-segmentation"}