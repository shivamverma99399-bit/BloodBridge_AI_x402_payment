from fastapi import APIRouter, Depends, Request
from app.schemas.expiry import PredictExpiryRequest, PredictExpiryOutput
from app.schemas.common import StandardResponse
from app.services.expiry_service import expiry_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/predict-expiry",
    response_model=StandardResponse[PredictExpiryOutput],
    summary="Predict Expiration & Discard Risk",
    description="Identifies near-expiry RBC/Platelet units and evaluates cost waste risk probabilities."
)
def predict_expiry(
    request: Request,
    payload: PredictExpiryRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return expiry_service.predict_expiry(payload, request_id=request_id)
