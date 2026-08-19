from fastapi import APIRouter, Depends, Request
from app.schemas.explainability import ExplainAiRequest, ExplainAiOutput
from app.schemas.common import StandardResponse
from app.services.explain_service import explain_service
from app.middleware.auth_middleware import get_current_subscriber

router = APIRouter()

@router.post(
    "/explain-ai",
    response_model=StandardResponse[ExplainAiOutput],
    summary="Explainable AI Clinical Audit Trail",
    description="Generates audit-ready clinical explainability logs detailing prediction factor weights and decision trees."
)
@router.post(
    "/explain-decision",
    response_model=StandardResponse[ExplainAiOutput],
    summary="Explainable AI Clinical Audit Trail (Alias)",
    description="Generates audit-ready clinical explainability logs detailing prediction factor weights and decision trees."
)
def explain_ai(
    request: Request,
    payload: ExplainAiRequest,
    subscriber: dict = Depends(get_current_subscriber)
):
    request_id = getattr(request.state, "request_id", None)
    return explain_service.explain_prediction(payload, request_id=request_id)
