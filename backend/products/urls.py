
from django.urls import path

from .views import (
    product_list,
    product_detail,
    artisan_product_list,
)

urlpatterns = [
    # Public product list and artisan product creation
    path('', product_list, name='product-list'),

    # Public product details and artisan product updates/deletion
    path('<int:product_id>/', product_detail, name='product-detail'),

    # Authenticated artisan's own products
    path(
        'artisan/my-products/',
        artisan_product_list,
        name='artisan-product-list'
    ),
]
