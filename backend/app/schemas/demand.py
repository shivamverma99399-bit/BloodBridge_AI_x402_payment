from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class DemandForecastRequest(BaseModel):
    facility_id: str = Field(..., example="METRO-TRAUMA-1")
    forecast_horizon_days: int = Field(14, example=14)
    historical_daily_usage: Dict[str, float] = Field(..., example={"O_NEG": 3.5, "O_POS": 8.0, "A_POS": 6.2})
    upcoming_surgeries: List[Dict[str, Any]] = Field(default_factory=list, example=[{"procedure": "CARDIAC_CABG", "blood_units_needed": 4}])
    seasonal_factor: Optional[float] = Field(1.1, example=1.1)
    is_holiday_window: Optional[bool] = Field(False, example=False)

class DemandForecastItem(BaseModel):
    blood_type: str
    baseline_daily_demand: float
    projected_total_units_needed: int
    demand_trend: str
    p10_optimistic_demand: Optional[int] = None
    p50_expected_demand: Optional[int] = None
    p90_surge_demand: Optional[int] = None

class DemandForecastOutput(BaseModel):
    facility_id: str
    forecast_horizon_days: int
    forecast_details: List[DemandForecastItem]
    day_of_week_seasonality: Optional[Dict[str, float]] = None
    probabilistic_confidence_bands: Optional[Dict[str, Any]] = None
    attestation_state_hash: Optional[str] = None
