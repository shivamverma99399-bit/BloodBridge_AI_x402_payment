from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class ShortageRequest(BaseModel):
    facility_id: str = Field(..., example="HOSP-NYC-402")
    horizon_days: int = Field(14, ge=1, le=90, example=14)
    current_inventory: Dict[str, int] = Field(..., example={"O_NEG": 12, "O_POS": 45, "A_NEG": 8, "B_POS": 22})
    scheduled_surgeries_count: Optional[int] = Field(0, example=84)

class BloodShortageItem(BaseModel):
    blood_type: str
    current_stock: int
    projected_demand: int
    deficit: int
    stockout_risk: str
    depletion_days: float
    compatible_substitutes: Optional[List[str]] = None
    safe_substitution_units: Optional[int] = 0

class ShortagePredictionOutput(BaseModel):
    facility_id: str
    forecast_horizon_days: int
    overall_shortage_risk: str
    items: List[BloodShortageItem]
    emergency_substitution_matrix: Optional[Dict[str, Any]] = None
    probabilistic_curves: Optional[Dict[str, Any]] = None
    attestation_state_hash: Optional[str] = None
