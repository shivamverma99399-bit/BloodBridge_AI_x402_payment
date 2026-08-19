from pydantic import BaseModel, Field
from typing import Dict, List, Optional

class DestinationFacilityRequirement(BaseModel):
    facility_id: str = Field(..., example="ST-JUDE-HOSPITAL")
    required_units: Dict[str, int] = Field(..., example={"O_NEG": 5, "O_POS": 10})
    distance_km: float = Field(..., example=14.2)

class SmartRedistributionRequest(BaseModel):
    source_facility: str = Field(..., example="REGIONAL-BLOOD-HUB-A")
    destination_facilities: List[DestinationFacilityRequirement]
    available_units_for_transfer: Dict[str, int] = Field(..., example={"O_NEG": 10, "O_POS": 20})
    max_transit_time_mins: Optional[int] = Field(45, example=45)

class TransferRouteRecommendation(BaseModel):
    route_id: str
    target_facility_id: str
    transferred_units: Dict[str, int]
    estimated_transit_mins: int
    cold_chain_compliance_score: float

class SmartRedistributionOutput(BaseModel):
    source_facility: str
    total_units_optimized: int
    optimal_routes: List[TransferRouteRecommendation]
