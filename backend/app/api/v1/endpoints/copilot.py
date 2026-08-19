import uuid
from fastapi import APIRouter
from app.schemas.copilot import (
    CopilotBriefingRequest,
    CopilotBriefingOutput,
    CopilotQueryRequest,
    CopilotQueryOutput
)
from app.schemas.common import StandardResponse
from app.engines.copilot_engine import copilot_engine

router = APIRouter()

@router.post("/briefing", response_model=StandardResponse[CopilotBriefingOutput], summary="AI Clinical Executive Briefing")
@router.post("/executive-briefing", response_model=StandardResponse[CopilotBriefingOutput], include_in_schema=False)
async def generate_executive_briefing(payload: CopilotBriefingRequest):
    req_id = f"copilot_brief_{uuid.uuid4().hex[:8]}"
    return copilot_engine.execute(payload, req_id)

@router.post("/query", response_model=StandardResponse[CopilotQueryOutput], summary="AI Clinical Inventory Q&A")
@router.post("/ask", response_model=StandardResponse[CopilotQueryOutput], include_in_schema=False)
async def query_clinical_inventory(payload: CopilotQueryRequest):
    req_id = f"copilot_q_{uuid.uuid4().hex[:8]}"
    return copilot_engine.answer_query(payload, req_id)
