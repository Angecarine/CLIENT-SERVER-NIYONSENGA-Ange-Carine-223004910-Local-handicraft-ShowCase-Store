
from django.test import TestCase, SimpleTestCase
from rest_framework.test import APIClient

from .serializers import ProductSerializer


class ProductSerializerTests(SimpleTestCase):

    def valid_product_data(self):
        return {
            "name": "Traditional Basket",
            "description": "A handmade Rwandan basket.",
            "price": "15000.00",
            "stock": 8,
            "image_url": None,
        }

    def test_valid_product_data_is_accepted(self):
        serializer = ProductSerializer(
            data=self.valid_product_data()
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_product_without_name_is_rejected(self):
        data = self.valid_product_data()
        data.pop("name")

        serializer = ProductSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("name", serializer.errors)

    def test_negative_stock_is_rejected(self):
        data = self.valid_product_data()
        data["stock"] = -1

        serializer = ProductSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("stock", serializer.errors)

    def test_product_name_over_150_characters_is_rejected(self):
        data = self.valid_product_data()
        data["name"] = "A" * 151

        serializer = ProductSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("name", serializer.errors)

    def test_invalid_price_is_rejected(self):
        data = self.valid_product_data()
        data["price"] = "not-a-price"

        serializer = ProductSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn("price", serializer.errors)


class ProductAPISecurityTests(TestCase):

    def setUp(self):
        self.client = APIClient()

    def test_products_can_be_viewed_without_login(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)

    def test_product_creation_requires_login(self):
        response = self.client.post(
            "/api/products/",
            {
                "name": "Test Basket",
                "description": "Testing only",
                "price": "15000.00",
                "stock": 5,
            },
            format="json"
        )

        self.assertEqual(response.status_code, 401)

    def test_product_update_requires_login(self):
        response = self.client.patch(
            "/api/products/1/",
            {"name": "Test Update"},
            format="json"
        )

        self.assertEqual(response.status_code, 401)

    def test_product_deletion_requires_login(self):
        response = self.client.delete("/api/products/1/")

        self.assertEqual(response.status_code, 401)
