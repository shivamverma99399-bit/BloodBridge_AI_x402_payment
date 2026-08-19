from pydantic import BaseModel, Field
from typing import Generic, TypeVar, List, Any
import uuid
import datetime

T = TypeVar('T')

class StandardResponse(BaseModel, Generic[T]):
    model_config = {"protected_namespaces": ()}

    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="Unique request identifier")
    model: str = Field(default="Deterministic Rule Engine", description="Active AI prediction model name")
    model_version: str = Field(default="1.0.0", description="Active model version identifier")
    generated_at: str = Field(
        default_factory=lambda: datetime.datetime.utcnow().isoformat() + "Z",
        description="ISO-8601 UTC timestamp when prediction was generated"
    )
    prediction: T = Field(description="Structured prediction output payload")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Dynamic confidence score between 0.0 and 1.0")
    reasoning: str = Field(..., description="Healthcare clinical logic breakdown")
    supporting_evidence: List[Any] = Field(default_factory=list, description="Key metrics supporting prediction decision")
    recommendation: str = Field(..., description="Actionable clinical or operational instruction")
