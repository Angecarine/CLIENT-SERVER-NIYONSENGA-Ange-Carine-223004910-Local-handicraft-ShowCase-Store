from django.urls import path

from .views import (
    order_list,
    order_detail,
    artisan_order_list
)

urlpatterns = [
    path('', order_list, name='order-list'),
    path('artisan/', artisan_order_list, name='artisan-order-list'),
    path('<int:order_id>/', order_detail, name='order-detail'),
]