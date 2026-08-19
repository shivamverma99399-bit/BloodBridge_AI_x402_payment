from typing import Optional
from supabase import create_client, Client
from app.core.config import settings

def get_supabase_client() -> Optional[Client]:
    """Returns official Supabase Python client instance if configured in environment."""
    url = settings.SUPABASE_URL
    key = settings.SUPABASE_KEY

    if not url or not key or "your-project" in url:
        return None

    try:
        return create_client(url, key)
    except Exception as e:
        print(f"[Supabase Init Exception] {e}")
        return None

supabase_client: Optional[Client] = get_supabase_client()
