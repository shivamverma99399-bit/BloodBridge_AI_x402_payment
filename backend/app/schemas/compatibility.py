from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class CompatibilityRequest(BaseModel):
    recipient_blood_group: str = Field(..., example="A-NEG")
    component_type: str = Field("RBC", example="RBC")
    units_required: int = Field(2, ge=1, example=2)
    current_inventory: Optional[Dict[str, int]] = Field(
        default_factory=dict,
        example={"O-NEG": 4, "O-POS": 12, "A-NEG": 1, "A-POS": 8}
    )

class CompatibilityMatrixItem(BaseModel):
    blood_group: str
    is_direct_match: bool
    is_safe_substitute: bool
    crossmatch_priority: int
    special_notes: Optional[str] = None

class CompatibilityResponseOutput(BaseModel):
    recipient_blood_group: str
    component_type: str
    universal_donor_buffer: str
    compatible_donor_groups: List[str]
    substitution_recommendation: Dict[str, Any]
    compatibility_matrix: List[CompatibilityMatrixItem]
    clinical_audit_hash: str
