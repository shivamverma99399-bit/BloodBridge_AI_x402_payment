from typing import Dict, Any
from app.ai.base_engine import BaseAIEngine
from app.engines.shortage_engine import RuleBasedShortageEngine
from app.engines.demand_engine import RuleBasedDemandEngine
from app.engines.expiry_engine import RuleBasedExpiryEngine
from app.engines.redistribution_engine import RuleBasedRedistributionEngine
from app.engines.emergency_engine import RuleBasedEmergencyEngine
from app.engines.explain_engine import RuleBasedExplainEngine

class EngineRegistry:
    """
    Central AI Model Registry for resolving domain prediction engines.
    Enables zero-downtime swapping between Rule Engines and Machine Learning Models.
    """
    def __init__(self):
        self._engines: Dict[str, BaseAIEngine] = {}
        self._initialize_default_engines()

    def _initialize_default_engines(self):
        """Registers default rule-based prediction engines."""
        self._engines["shortage"] = RuleBasedShortageEngine()
        self._engines["demand"] = RuleBasedDemandEngine()
        self._engines["expiry"] = RuleBasedExpiryEngine()
        self._engines["redistribution"] = RuleBasedRedistributionEngine()
        self._engines["emergency"] = RuleBasedEmergencyEngine()
        self._engines["explain"] = RuleBasedExplainEngine()

    def register_engine(self, domain: str, engine: BaseAIEngine):
        """Registers or overrides an engine instance for a prediction domain."""
        self._engines[domain] = engine

    def get_engine(self, domain: str) -> BaseAIEngine:
        """Retrieves the active engine instance for a given domain."""
        engine = self._engines.get(domain)
        if not engine:
            raise KeyError(f"No prediction engine registered for domain '{domain}'.")
        return engine

# Global Singleton Instance
engine_registry = EngineRegistry()
