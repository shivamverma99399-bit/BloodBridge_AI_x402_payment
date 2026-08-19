from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class CopilotBriefingRequest(BaseModel):
    facility_id: Optional[str] = Field("Apollo Blood Centre", example="Apollo Blood Centre")
    time_horizon_days: int = Field(7, ge=1, le=30, example=7)
    focus_areas: Optional[List[str]] = Field(
        default_factory=lambda: ["SHORTAGE", "EXPIRY", "EMERGENCY_BUFFER", "DONOR_RECALL"],
        example=["SHORTAGE", "EXPIRY"]
    )

class CopilotQueryRequest(BaseModel):
    query: str = Field(..., example="What is the depletion risk for O-NEG over the weekend?")
    facility_id: Optional[str] = Field("Apollo Blood Centre", example="Apollo Blood Centre")

class CopilotActionItem(BaseModel):
    priority: str
    category: str
    action: str
    affected_blood_groups: List[str]
    estimated_impact: str

class CopilotBriefingOutput(BaseModel):
    facility_id: str
    generated_at: str
    executive_summary: str
    risk_level: str
    critical_alerts: List[str]
    action_items: List[CopilotActionItem]
    key_metrics_summary: Dict[str, Any]
    attestation_state_hash: str

class CopilotQueryOutput(BaseModel):
    query: str
    answer: str
    intent: str
    relevant_metrics: Dict[str, Any]
    recommended_next_step: str
    confidence_score: float
