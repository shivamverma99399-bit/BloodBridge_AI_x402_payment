from fastapi import APIRouter, Depends, Request
from app.schemas.demand import DemandForecastRequest, DemandForecastOutput
from app.schemas.common import StandardResponse
from app.services.demand_service import demand_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/demand-forecast",
    response_model=StandardResponse[DemandForecastOutput],
    summary="Forecast Hospital Blood Demand",
    description="Projects 7/14/30-day demand surges using surgical procedures and historical burn velocity."
)
@router.post(
    "/predict-demand",
    response_model=StandardResponse[DemandForecastOutput],
    summary="Forecast Hospital Blood Demand (Alias)",
    description="Projects 7/14/30-day demand surges using surgical procedures and historical burn velocity."
)
def demand_forecast(
    request: Request,
    payload: DemandForecastRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return demand_service.forecast_demand(payload, request_id=request_id)
