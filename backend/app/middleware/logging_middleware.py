import time
import uuid
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from app.repositories.log_repository import log_repository

class AnalyticsLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = time.time()
        
        # Attach or generate request_id
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id

        # Extract authorization bearer key if present
        auth_header = request.headers.get("Authorization", "")
        api_key = auth_header.replace("Bearer ", "").strip() if auth_header.startswith("Bearer ") else "anonymous"

        response = await call_next(request)

        # Calculate latency
        process_time_ms = round((time.time() - start_time) * 1000, 2)
        response.headers["X-Response-Time-Ms"] = str(process_time_ms)
        response.headers["X-Request-ID"] = request_id

        # Async logging for /api/ routes
        if request.url.path.startswith("/api/"):
            log_repository.log_api_call({
                "request_id": request_id,
                "user_id": getattr(request.state, "user_id", "usr_anonymous"),
                "api_key": api_key,
                "endpoint": request.url.path,
                "method": request.method,
                "status_code": response.status_code,
                "response_time_ms": process_time_ms,
                "ip_address": request.client.host if request.client else "unknown"
            })

        return response
