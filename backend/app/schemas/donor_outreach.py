from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class DonorOutreachRequest(BaseModel):
    facility_id: Optional[str] = Field("Apollo Blood Centre", example="Apollo Blood Centre")
    target_blood_groups: Optional[List[str]] = Field(
        default=None,
        example=["O-NEG", "A-NEG", "B-NEG"]
    )
    max_donors_to_recall: int = Field(10, ge=1, le=50, example=10)
    urgency_tier: Optional[str] = Field("AUTO_DETECT", example="AUTO_DETECT")

class RecommendedDonorCandidate(BaseModel):
    donor_id: str
    blood_group: str
    days_since_last_donation: int
    eligibility_status: str
    contact_priority_score: float
    distance_km: float
    recommended_channel: str
    scheduled_appointment_slot: str
    rationale: str

class DonorOutreachOutput(BaseModel):
    facility_id: str
    targeted_shortage_groups: List[str]
    total_eligible_donors_identified: int
    predicted_yield_units: int
    outreach_priority_tier: str
    recommended_candidates: List[RecommendedDonorCandidate]
    attestation_state_hash: str
