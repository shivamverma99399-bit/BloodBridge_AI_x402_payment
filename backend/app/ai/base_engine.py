from abc import ABC, abstractmethod
from typing import Any, Generic, TypeVar
from app.schemas.common import StandardResponse

T = TypeVar('T')

class BaseAIEngine(ABC, Generic[T]):
    """
    Abstract Base Class for BloodBridge AI Prediction Engines.
    Decouples deterministic rule engines from future ML model implementations.
    """
    model_name: str = "Base Engine"
    model_version: str = "1.0.0"

    @abstractmethod
    def execute(self, payload: Any, request_id: str) -> StandardResponse[T]:
        """Executes prediction logic and returns StandardResponse with metadata."""
        pass
