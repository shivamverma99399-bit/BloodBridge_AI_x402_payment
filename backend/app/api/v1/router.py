from fastapi import APIRouter
from app.api.v1.endpoints import (
    shortage,
    demand,
    expiry,
    redistribution,
    emergency,
    explainability,
    analytics,
    his_router,
    copilot,
    donor_outreach,
    compatibility
)

api_v1_router = APIRouter()

api_v1_router.include_router(his_router.router, tags=["Layer 1 HIS Operational Operations"])
api_v1_router.include_router(shortage.router, tags=["Shortage Prediction"])
api_v1_router.include_router(demand.router, tags=["Demand Forecasting"])
api_v1_router.include_router(expiry.router, tags=["Expiration Prediction"])
api_v1_router.include_router(redistribution.router, tags=["Smart Redistribution"])
api_v1_router.include_router(emergency.router, tags=["Emergency Response"])
api_v1_router.include_router(explainability.router, tags=["Explainable AI"])
api_v1_router.include_router(compatibility.router, prefix="/compatibility", tags=["Blood Group Compatibility"])
api_v1_router.include_router(copilot.router, prefix="/copilot", tags=["Clinical AI Copilot"])
api_v1_router.include_router(donor_outreach.router, prefix="/donor-outreach", tags=["Predictive Donor Recall"])
api_v1_router.include_router(analytics.router, tags=["Analytics & Usage"])
