
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiUrl } from "@/lib/api";

type PlaceOrderProps = {
  productId: number;
  stock: number;
};

type OrderResponse = {
  error?: string;
  debug?: string;
  detail?: string;
  order_id?: number | string;
  id?: number | string;
  total?: number | string;
};

export default function PlaceOrder({
  productId,
  stock,
}: PlaceOrderProps) {
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handlePlaceOrder() {
    setMessage("");
    setIsError(false);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > stock
    ) {
      setIsError(true);
      setMessage("Please select a valid quantity.");
      return;
    }

    setLoading(true);

    try {
      // Get the current customer session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error(
          "Unable to check your login session. Please log in again."
        );
      }

      if (!session) {
        router.push("/login");
        return;
      }

      // Send the order request to Django
      const response = await fetch(apiUrl("/api/orders/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          items: [
            {
              product_id: productId,
              quantity: quantity,
            },
          ],
        }),
      });

      // Read the response
      const responseText = await response.text();

      let result: OrderResponse = {};

      try {
        result = responseText
          ? (JSON.parse(responseText) as OrderResponse)
          : {};
      } catch {
        result = {
          error: responseText || "Invalid server response.",
        };
      }

      // Display detailed errors from Django
      if (!response.ok) {
        const errorMessage = [
          result.error,
          result.debug,
          result.detail,
        ]
          .filter(Boolean)
          .join(" | ");

        throw new Error(
          `HTTP ${response.status}: ${
            errorMessage || "Unable to place your order."
          }`
        );
      }

      // Display successful order
      const orderNumber =
        result.order_id ?? result.id ?? "Unknown";

      const total = Number(result.total ?? 0);

      setIsError(false);

      setMessage(
        `Order placed successfully! Order number: ${orderNumber}. Total: ${total.toLocaleString("en-RW")} RWF.`
      );

      setQuantity(1);

      router.refresh();
    } catch (error) {
      setIsError(true);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <label
        htmlFor="order-quantity"
        className="mb-2 block font-semibold text-gray-700"
      >
        Select Quantity
      </label>

      <input
        id="order-quantity"
        type="number"
        min="1"
        max={stock}
        value={quantity}
        onChange={(event) =>
          setQuantity(Number(event.target.value))
        }
        disabled={loading || stock <= 0}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-black"
      />

      {stock <= 0 ? (
        <p className="mt-3 font-semibold text-red-600">
          This product is out of stock.
        </p>
      ) : (
        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={loading}
          className="mt-4 w-full rounded-lg bg-[#a66b35] px-6 py-3 font-semibold text-white hover:bg-[#855328] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      )}

      {message && (
        <p
          role="status"
          className={`mt-4 break-words rounded-lg p-3 text-sm ${
            isError
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
