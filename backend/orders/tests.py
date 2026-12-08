from django.test import TestCase

# Create your tests here.

from types import SimpleNamespace
from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient


class OrderAPITests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("order-list")

    def test_unauthenticated_customer_cannot_view_orders(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, 401)

    def test_unauthenticated_customer_cannot_create_order(self):
        response = self.client.post(
            self.url,
            {"items": [{"product_id": 1, "quantity": 1}]},
            format="json"
        )

        self.assertEqual(response.status_code, 401)

    @patch("orders.views.get_user_supabase")
    def test_empty_order_items_are_rejected(self, mock_supabase):
        self.client.force_authenticate(
            user=SimpleNamespace(is_authenticated=True),
            token="test-token"
        )

        response = self.client.post(
            self.url,
            {"items": []},
            format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["error"],
            "Please provide at least one order item."
        )
        mock_supabase.assert_called_once()

    @patch("orders.views.get_user_supabase")
    def test_invalid_order_item_is_rejected(self, mock_supabase):
        self.client.force_authenticate(
            user=SimpleNamespace(is_authenticated=True),
            token="test-token"
        )

        response = self.client.post(
            self.url,
            {"items": [{"product_id": 1, "quantity": 0}]},
            format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.data)

    @patch("orders.views.get_user_supabase")
    def test_non_integer_quantity_is_rejected(self, mock_supabase):
        self.client.force_authenticate(
            user=SimpleNamespace(is_authenticated=True),
            token="test-token"
        )

        response = self.client.post(
            self.url,
            {"items": [{"product_id": 1, "quantity": "two"}]},
            format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.data)
