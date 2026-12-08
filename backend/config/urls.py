
from django.contrib import admin
from django.urls import path, include
from products.views import password_reset_page

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', password_reset_page, name='home'),
    path('api/products/', include('products.urls')),
    path('api/orders/', include('orders.urls')),
    path('password-reset/', password_reset_page, name='password-reset'),
]
