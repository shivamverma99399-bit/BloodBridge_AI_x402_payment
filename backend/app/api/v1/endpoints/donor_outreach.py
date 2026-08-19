import uuid
from fastapi import APIRouter
from app.schemas.donor_outreach import (
    DonorOutreachRequest,
    DonorOutreachOutput
)
from app.schemas.common import StandardResponse
from app.engines.donor_outreach_engine import donor_outreach_engine

router = APIRouter()

@router.post("/recommendations", response_model=StandardResponse[DonorOutreachOutput], summary="Predictive Voluntary Donor Recall")
@router.post("/recall", response_model=StandardResponse[DonorOutreachOutput], include_in_schema=False)
async def recommend_donor_outreach(payload: DonorOutreachRequest):
    req_id = f"donor_recall_{uuid.uuid4().hex[:8]}"
    return donor_outreach_engine.execute(payload, req_id)
