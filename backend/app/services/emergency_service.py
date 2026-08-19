from app.schemas.emergency import EmergencyResponseRequest, EmergencyResponseOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class EmergencyService:
    def process_emergency(self, request: EmergencyResponseRequest, request_id: str) -> StandardResponse[EmergencyResponseOutput]:
        engine = engine_registry.get_engine("emergency")
        return engine.execute(request, request_id)

emergency_service = EmergencyService()
