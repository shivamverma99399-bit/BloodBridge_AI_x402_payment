from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional

class ExplainAiRequest(BaseModel):
    prediction_id: Optional[str] = Field("PRED-99402", example="PRED-99402")
    endpoint_name: str = Field(..., example="/api/v1/predict-shortage")
    input_payload: Dict[str, Any] = Field(..., example={"facility_id": "HOSP-NYC-402"})

class ClinicalDecisionFactor(BaseModel):
    factor_name: str
    weight: float
    contribution: str

class ExplainAiOutput(BaseModel):
    prediction_id: str
    endpoint_name: str
    decision_tree_summary: str
    key_factors: List[ClinicalDecisionFactor]
    compliance_protocol_reference: str
