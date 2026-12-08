
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from supabase import create_client
from django.conf import settings


class SupabaseAuthentication(BaseAuthentication):

    def authenticate_header(self, request):
        return 'Bearer'

    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')

        if not auth_header:
            return None

        if not auth_header.startswith('Bearer '):
            raise AuthenticationFailed(
                'Invalid authorization header.'
            )

        token = auth_header.split(' ', 1)[1].strip()

        if not token:
            raise AuthenticationFailed(
                'Access token is missing.'
            )

        try:
            supabase = create_client(
                settings.SUPABASE_URL,
                settings.SUPABASE_KEY
            )

            response = supabase.auth.get_user(token)

            if not response or not response.user:
                raise AuthenticationFailed(
                    'Invalid access token.'
                )

            user = response.user

            if not user.id:
                raise AuthenticationFailed(
                    'User ID is missing.'
                )

            return (user, token)

        except AuthenticationFailed:
            raise

        except Exception:
            raise AuthenticationFailed(
                'Supabase authentication failed.'
            )
