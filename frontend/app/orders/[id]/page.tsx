
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { apiUrl } from "@/lib/api";

type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  unit_price: number | string;
};

type Order = {
  id: number;
  total: number | string;
  created_at: string;
  status: string;
  items: OrderItem[];
};

function OrderDetailsContent() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw new Error("Unable to check your login session.");
        }

        if (!session) {
          throw new Error("Please log in to view this order.");
        }

        const response = await fetch(
          apiUrl(`/api/orders/${orderId}/`),
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to retrieve order details."
          );
        }

        setOrder(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        <p className="text-lg text-gray-700">
          Loading order details...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/orders"
          className="font-semibold text-amber-800 hover:underline"
        >
          ← Back to My Orders
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Order Details
        </h1>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!error && order && (
          <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Order #{order.id}
              </h2>

              <span className="rounded-full bg-yellow-100 px-4 py-2 font-semibold text-yellow-800">
                {order.status || "Pending"}
              </span>
            </div>

            <p className="mt-3 text-gray-600">
              Order Date:{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>

            <div className="mt-6 border-t pt-5">

              <h3 className="mb-5 text-lg font-bold text-gray-800">
                Ordered Products
              </h3>

              {order.items && order.items.length > 0 ? (
                order.items.map((item) => (
                  <div
                    key={item.id}
                    className="mb-5 flex flex-wrap justify-between gap-4 border-b pb-4"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        {item.product_name ||
                          `Product #${item.product_id}`}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        Unit Price:{" "}
                        {Number(item.unit_price).toLocaleString("en-RW")} RWF
                      </p>
                    </div>

                    <p className="font-bold text-gray-900">
                      {(
                        Number(item.unit_price) * item.quantity
                      ).toLocaleString("en-RW")} RWF
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">
                  No products found for this order.
                </p>
              )}

              <div className="mt-6 flex justify-between border-t pt-5">
                <span className="text-xl font-bold text-gray-900">
                  Total:
                </span>

                <span className="text-xl font-extrabold text-amber-800">
                  {Number(order.total).toLocaleString("en-RW")} RWF
                </span>
              </div>
            </div>

          </section>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-block rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white hover:bg-amber-900"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-10 text-center text-sm text-gray-500">
          Developed by NIYONSENGA Ange Carine
        </p>

      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 p-10 text-center">
          Loading order details...
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
