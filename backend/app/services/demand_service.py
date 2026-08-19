from app.schemas.demand import DemandForecastRequest, DemandForecastOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class DemandService:
    def forecast_demand(self, request: DemandForecastRequest, request_id: str) -> StandardResponse[DemandForecastOutput]:
        engine = engine_registry.get_engine("demand")
        return engine.execute(request, request_id)

demand_service = DemandService()
