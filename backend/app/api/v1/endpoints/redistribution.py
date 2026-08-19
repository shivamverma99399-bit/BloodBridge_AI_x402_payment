from fastapi import APIRouter, Depends, Request
from app.schemas.redistribution import SmartRedistributionRequest, SmartRedistributionOutput
from app.schemas.common import StandardResponse
from app.services.redistribution_service import redistribution_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/smart-redistribution",
    response_model=StandardResponse[SmartRedistributionOutput],
    summary="Optimize Inter-Hospital Blood Exchange",
    description="Calculates minimum-transit exchange routes between nearby regional hospitals to balance inventory."
)
@router.post(
    "/recommend-redistribution",
    response_model=StandardResponse[SmartRedistributionOutput],
    summary="Optimize Inter-Hospital Blood Exchange (Alias)",
    description="Calculates minimum-transit exchange routes between nearby regional hospitals to balance inventory."
)
def smart_redistribution(
    request: Request,
    payload: SmartRedistributionRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return redistribution_service.optimize_redistribution(payload, request_id=request_id)
