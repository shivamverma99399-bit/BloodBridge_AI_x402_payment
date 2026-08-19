from fastapi import APIRouter, Depends, Request
from app.schemas.emergency import EmergencyResponseRequest, EmergencyResponseOutput
from app.schemas.common import StandardResponse
from app.services.emergency_service import emergency_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/emergency-response",
    response_model=StandardResponse[EmergencyResponseOutput],
    summary="Mass Casualty Emergency Dispatch",
    description="Calculates multi-hub emergency blood allocation matrices for mass casualty trauma incidents."
)
@router.post(
    "/emergency-dispatch",
    response_model=StandardResponse[EmergencyResponseOutput],
    summary="Mass Casualty Emergency Dispatch (Alias)",
    description="Calculates multi-hub emergency blood allocation matrices for mass casualty trauma incidents."
)
def emergency_response(
    request: Request,
    payload: EmergencyResponseRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return emergency_service.process_emergency(payload, request_id=request_id)
