
from rest_framework.exceptions import PermissionDenied
from supabase import create_client
from django.conf import settings


def get_artisan_profile(user, access_token):
    """
    Retrieve the authenticated user's artisan profile.
    """

    try:
        client = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_KEY
        )

        # Use the user's access token so Supabase RLS applies.
        client.postgrest.auth(access_token)

        result = (
            client.table('user_profiles')
            .select('role, artisan_id')
            .eq('id', str(user.id))
            .single()
            .execute()
        )

        profile = result.data

        if not profile:
            raise PermissionDenied('User profile not found.')

        if profile.get('role') != 'artisan':
            raise PermissionDenied('Only artisans can perform this action.')

        if not profile.get('artisan_id'):
            raise PermissionDenied('Artisan profile is not linked.')

        return profile

    except PermissionDenied:
        raise

    except Exception:
        raise PermissionDenied('Could not verify artisan profile.')
