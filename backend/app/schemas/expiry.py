from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class InventoryUnitItem(BaseModel):
    unit_id: str = Field(..., example="U-1093")
    blood_type: str = Field(..., example="O_POS")
    component_type: str = Field("RBC", example="RBC")
    days_to_expiration: int = Field(..., example=3)
    storage_temp_celsius: Optional[float] = Field(4.0, example=4.0)

class PredictExpiryRequest(BaseModel):
    facility_id: str = Field(..., example="HOSP-SUBURBAN-12")
    inventory_units: Optional[List[InventoryUnitItem]] = Field(default_factory=list)

class ExpiringUnitAnalysis(BaseModel):
    unit_id: str
    blood_type: str
    component: Optional[str] = "RBC"
    days_remaining: int
    discard_probability: float
    waste_risk_category: str
    suggested_action: str
    thermal_preservation_score: Optional[float] = 98.5
    fefo_priority_rank: Optional[int] = 1

class PredictExpiryOutput(BaseModel):
    facility_id: str
    total_units_analyzed: int
    units_at_risk_count: int
    potential_cost_waste_usd: float
    expiring_units: List[ExpiringUnitAnalysis]
    cold_chain_compliance_metrics: Optional[Dict[str, Any]] = None
    fefo_dispatch_queue: Optional[List[str]] = None
    attestation_state_hash: Optional[str] = None
