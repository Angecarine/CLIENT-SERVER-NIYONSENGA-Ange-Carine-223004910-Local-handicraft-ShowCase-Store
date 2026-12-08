
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import PermissionDenied

from django.conf import settings
from supabase import create_client

from products.permissions import get_artisan_profile


def get_user_supabase(token):
    """
    Create a Supabase client using the logged-in user's token.
    """
    client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    client.postgrest.auth(token)

    return client


@api_view(['GET', 'POST'])
def order_list(request):

    if not request.auth:
        return Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        user_supabase = get_user_supabase(request.auth)

        if request.method == 'GET':

            result = (
                user_supabase.table('orders')
                .select('*')
                .order('id', desc=True)
                .execute()
            )

            return Response(
                result.data,
                status=status.HTTP_200_OK
            )

        items = request.data.get('items')

        if not isinstance(items, list) or not items:
            return Response(
                {'error': 'Please provide at least one order item.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in items:

            if not isinstance(item, dict):
                return Response(
                    {'error': 'Invalid order item.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            product_id = item.get('product_id')
            quantity = item.get('quantity')

            if (
                isinstance(product_id, bool)
                or not isinstance(product_id, int)
                or product_id <= 0
                or isinstance(quantity, bool)
                or not isinstance(quantity, int)
                or quantity <= 0
            ):
                return Response(
                    {
                        'error': 'Each item needs a valid product ID and positive quantity.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        result = user_supabase.rpc(
            'create_customer_order',
            {'p_items': items}
        ).execute()

        return Response(
            result.data,
            status=status.HTTP_201_CREATED
        )

    except Exception as error:

        print("ORDER API ERROR:", repr(error), flush=True)

        if request.method == 'GET':
            return Response(
                {
                    'error': 'Unable to retrieve orders.',
                    'debug': str(error)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {
                'error': 'Order creation failed.',
                'debug': str(error)
            },
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['GET'])
def order_detail(request, order_id):

    if not request.auth:
        return Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        user_supabase = get_user_supabase(request.auth)

        order_result = (
            user_supabase.table('orders')
            .select('*')
            .eq('id', order_id)
            .execute()
        )

        if not order_result.data:
            return Response(
                {'error': 'Order not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        order = order_result.data[0]

        items_result = (
            user_supabase.table('order_items')
            .select('id, order_id, product_id, quantity, unit_price')
            .eq('order_id', order_id)
            .execute()
        )

        order_items = items_result.data or []

        product_ids = list(set(
            item['product_id'] for item in order_items
        ))

        product_names = {}

        if product_ids:

            products_result = (
                user_supabase.table('products')
                .select('id, name')
                .in_('id', product_ids)
                .execute()
            )

            product_names = {
                product['id']: product['name']
                for product in (products_result.data or [])
            }

        for item in order_items:
            item['product_name'] = product_names.get(
                item['product_id'],
                'Product not found'
            )

        order['items'] = order_items

        return Response(
            order,
            status=status.HTTP_200_OK
        )

    except Exception as error:

        print("ORDER DETAIL ERROR:", repr(error), flush=True)

        return Response(
            {
                'error': 'Unable to retrieve order details.',
                'debug': str(error)
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def artisan_order_list(request):
    """
    Retrieve orders containing products owned by the logged-in artisan.
    """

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

        artisan_id = profile['artisan_id']

        user_supabase = get_user_supabase(request.auth)

        # Get products owned by this artisan.
        products_result = (
            user_supabase.table('products')
            .select('id, name')
            .eq('artisan_id', artisan_id)
            .execute()
        )

        products = products_result.data or []

        if not products:
            return Response([], status=status.HTTP_200_OK)

        product_ids = [product['id'] for product in products]

        product_names = {
            product['id']: product['name']
            for product in products
        }

        # Get order items for this artisan's products.
        items_result = (
            user_supabase.table('order_items')
            .select('id, order_id, product_id, quantity, unit_price')
            .in_('product_id', product_ids)
            .execute()
        )

        order_items = items_result.data or []

        if not order_items:
            return Response([], status=status.HTTP_200_OK)

        order_ids = list(set(
            item['order_id'] for item in order_items
        ))

        # Get the related orders.
        orders_result = (
            user_supabase.table('orders')
            .select('*')
            .in_('id', order_ids)
            .order('id', desc=True)
            .execute()
        )

        orders = orders_result.data or []

        # Attach only this artisan's products to each order.
        for order in orders:
            order['items'] = []

            for item in order_items:
                if item['order_id'] == order['id']:
                    item['product_name'] = product_names.get(
                        item['product_id'],
                        'Product not found'
                    )

                    order['items'].append(item)

        return Response(
            orders,
            status=status.HTTP_200_OK
        )

    except PermissionDenied as error:
        return Response(
            {'error': str(error)},
            status=status.HTTP_403_FORBIDDEN
        )

    except Exception as error:
        print("ARTISAN ORDERS ERROR:", repr(error), flush=True)

        return Response(
            {
                'error': 'Unable to retrieve artisan orders.',
                'debug': str(error)
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
