
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import PermissionDenied, NotFound

from django.conf import settings
from django.shortcuts import render
from supabase import create_client

from supabase_client import supabase
from .serializers import ProductSerializer
from .permissions import get_artisan_profile


# Display the password reset page
def password_reset_page(request):
    return render(
        request,
        'products/password_reset.html',
        {
            'supabase_url': settings.SUPABASE_URL,
            'supabase_key': settings.SUPABASE_KEY,
        }
    )


# Create a Supabase client using the authenticated user's token
def get_user_supabase(token):
    client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )
    client.postgrest.auth(token)
    return client


# GET: Display all public products
# POST: Add a product (authenticated artisan only)
@api_view(['GET', 'POST'])
def product_list(request):

    if request.method == 'GET':
        try:
            result = (
                supabase.table('products')
                .select('*')
                .order('id')
                .execute()
            )

            return Response(
                result.data,
                status=status.HTTP_200_OK
            )

        except Exception as error:
            print("PRODUCT RETRIEVAL ERROR:", str(error))
            return Response(
                {'error': 'Unable to retrieve products.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    if not request.auth:
        return Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        profile = get_artisan_profile(
            request.user,
            request.auth
        )

        serializer = ProductSerializer(data=request.data)

        if not serializer.is_valid():
            print("PRODUCT VALIDATION ERRORS:", serializer.errors)
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        product_data = dict(serializer.validated_data)

        # Diagnostic information: values received by Django
        print("PRODUCT DATA RECEIVED:", product_data)

        # Use the authenticated artisan's profile
        product_data['artisan_id'] = profile['artisan_id']

        # Preserve the validated decimal price
        product_data['price'] = str(product_data['price'])

        print("PRODUCT DATA SENT TO SUPABASE:", product_data)

        user_supabase = get_user_supabase(request.auth)

        result = (
            user_supabase.table('products')
            .insert(product_data)
            .execute()
        )

        print("PRODUCT DATA SAVED:", result.data)

        return Response(
            result.data,
            status=status.HTTP_201_CREATED
        )

    except PermissionDenied as error:
        return Response(
            {'error': str(error.detail)},
            status=status.HTTP_403_FORBIDDEN
        )

    except Exception as error:
        print("PRODUCT CREATION ERROR:", str(error))
        return Response(
            {'error': 'Product creation failed.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# GET: Display one public product
# PATCH: Update an artisan's own product
# DELETE: Delete an artisan's own product
@api_view(['GET', 'PATCH', 'DELETE'])
def product_detail(request, product_id):

    if request.method == 'GET':
        try:
            result = (
                supabase.table('products')
                .select('*')
                .eq('id', product_id)
                .execute()
            )

            if not result.data:
                return Response(
                    {'error': 'Product not found.'},
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                result.data[0],
                status=status.HTTP_200_OK
            )

        except Exception as error:
            print("PRODUCT DETAIL ERROR:", str(error))
            return Response(
                {'error': 'Unable to retrieve product.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    if not request.auth:
        return Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        profile = get_artisan_profile(
            request.user,
            request.auth
        )

        user_supabase = get_user_supabase(request.auth)

        existing = (
            user_supabase.table('products')
            .select('*')
            .eq('id', product_id)
            .eq('artisan_id', profile['artisan_id'])
            .execute()
        )

        if not existing.data:
            raise NotFound(
                'Product not found or you do not own it.'
            )

        if request.method == 'PATCH':
            serializer = ProductSerializer(
                data=request.data,
                partial=True
            )

            if not serializer.is_valid():
                return Response(
                    serializer.errors,
                    status=status.HTTP_400_BAD_REQUEST
                )

            update_data = dict(serializer.validated_data)

            if 'price' in update_data:
                update_data['price'] = str(update_data['price'])

            result = (
                user_supabase.table('products')
                .update(update_data)
                .eq('id', product_id)
                .eq('artisan_id', profile['artisan_id'])
                .execute()
            )

            return Response(
                result.data,
                status=status.HTTP_200_OK
            )

        if request.method == 'DELETE':
            user_supabase.table('products').delete().eq(
                'id', product_id
            ).eq(
                'artisan_id', profile['artisan_id']
            ).execute()

            return Response(
                {'message': 'Product deleted successfully.'},
                status=status.HTTP_200_OK
            )

    except PermissionDenied as error:
        return Response(
            {'error': str(error.detail)},
            status=status.HTTP_403_FORBIDDEN
        )

    except NotFound as error:
        return Response(
            {'error': str(error.detail)},
            status=status.HTTP_404_NOT_FOUND
        )

    except Exception as error:
        print("PRODUCT OPERATION ERROR:", str(error))
        return Response(
            {'error': 'Product operation failed.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# GET: Display products belonging only to the logged-in artisan
@api_view(['GET'])
def artisan_product_list(request):

    if not request.auth:
        return Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        profile = get_artisan_profile(
            request.user,
            request.auth
        )

        user_supabase = get_user_supabase(request.auth)

        result = (
            user_supabase.table('products')
            .select('*')
            .eq('artisan_id', profile['artisan_id'])
            .order('id')
            .execute()
        )

        return Response(
            result.data,
            status=status.HTTP_200_OK
        )

    except PermissionDenied as error:
        return Response(
            {'error': str(error.detail)},
            status=status.HTTP_403_FORBIDDEN
        )

    except Exception as error:
        print("ARTISAN PRODUCT RETRIEVAL ERROR:", str(error))
        return Response(
            {'error': 'Unable to retrieve your products.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
