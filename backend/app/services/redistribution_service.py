from app.schemas.redistribution import SmartRedistributionRequest, SmartRedistributionOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class RedistributionService:
    def optimize_redistribution(self, request: SmartRedistributionRequest, request_id: str) -> StandardResponse[SmartRedistributionOutput]:
        engine = engine_registry.get_engine("redistribution")
        return engine.execute(request, request_id)

redistribution_service = RedistributionService()
