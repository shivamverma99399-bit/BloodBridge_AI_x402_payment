from fastapi import APIRouter, Depends, Request
from app.schemas.shortage import ShortageRequest, ShortagePredictionOutput
from app.schemas.common import StandardResponse
from app.services.shortage_service import shortage_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/predict-shortage",
    response_model=StandardResponse[ShortagePredictionOutput],
    summary="Predict Blood Shortage Risks",
    description="Forecasts inventory depletion days per blood type based on daily burn velocity and scheduled surgical demand."
)
def predict_shortage(
    request: Request,
    payload: ShortageRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return shortage_service.predict_shortage(payload, request_id=request_id)
