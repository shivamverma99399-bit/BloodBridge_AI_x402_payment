from fastapi import APIRouter, Depends, Header
from app.repositories.log_repository import log_repository
from app.middleware.auth_middleware import get_current_subscriber
from typing import Dict, Any

router = APIRouter()

@router.get(
    "/analytics/usage",
    summary="Get Backend API Usage & Connected Apps Analytics",
    description="Returns backend-calculated API request counts, recent call logs, and connected hospital application health metrics."
)
def get_usage_analytics(
    subscriber: dict = Depends(get_current_subscriber)
) -> Dict[str, Any]:
    api_key = subscriber.get("api_key", "bb_live_demo")
    return log_repository.get_usage_analytics(api_key)
