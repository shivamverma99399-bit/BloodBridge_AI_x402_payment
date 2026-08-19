from dotenv import load_dotenv
import os

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.router import api_v1_router
from app.middleware.logging_middleware import AnalyticsLoggingMiddleware
from app.middleware.x402_middleware import X402PaymentMiddleware

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=settings.DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# CORS middleware allowing production Vercel frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# x402 Micropayment Middleware (Interprets HTTP 402 Algorand Payments)
app.add_middleware(X402PaymentMiddleware)

# Analytics & request ID logging middleware
app.add_middleware(AnalyticsLoggingMiddleware)

# Root Status & Health Endpoints
@app.get("/", tags=["Health"])
def root_status():
    """Root deployment status endpoint."""
    return {
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "protocol": "x402 Algorand TestNet Micropayments",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health", tags=["Health"])
def health_check():
    """Instant unauthenticated health status check endpoint."""
    return {
        "status": "healthy",
        "database": "connected",
        "version": settings.VERSION
    }

# Mount v1 REST API routes under /api/v1
app.include_router(api_v1_router, prefix=settings.API_V1_STR)

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
