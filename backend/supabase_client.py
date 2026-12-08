
from django.conf import settings
from supabase import create_client

if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
    raise ValueError("Supabase URL or key is missing.")

supabase = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_KEY
)
