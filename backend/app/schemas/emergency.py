from pydantic import BaseModel, Field
from typing import List, Optional

class EmergencyResponseRequest(BaseModel):
    incident_id: str = Field(..., example="MCI-2026-904")
    trauma_center_id: str = Field(..., example="CENTRAL-TRAUMA-1")
    required_o_neg: int = Field(..., example=40)
    required_o_pos: int = Field(..., example=80)
    severity_tier: Optional[str] = Field("MASS_CASUALTY_TIER_1", example="MASS_CASUALTY_TIER_1")

class EmergencyHubAllocation(BaseModel):
    hub_id: str
    allocated_o_neg: int
    allocated_o_pos: int
    eta_minutes: int

class EmergencyResponseOutput(BaseModel):
    incident_id: str
    trauma_center_id: str
    fulfillment_percentage: float
    emergency_corridor_active: bool
    source_allocations: List[EmergencyHubAllocation]
