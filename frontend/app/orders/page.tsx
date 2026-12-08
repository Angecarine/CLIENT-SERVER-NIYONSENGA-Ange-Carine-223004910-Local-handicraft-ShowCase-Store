
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { apiUrl } from "@/lib/api";

type Order = {
  id: number;
  total: number | string;
  created_at: string;
  status?: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw new Error("Unable to check your login session.");
        }

        if (!session) {
          throw new Error("Please log in to view your orders.");
        }

        const response = await fetch(apiUrl("/api/orders/"), {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to retrieve your orders."
          );
        }

        if (!Array.isArray(result)) {
          throw new Error("The server returned an unexpected orders format.");
        }

        setOrders(result);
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

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        <p className="text-lg text-gray-700">
          Loading your orders...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="font-semibold text-amber-800 hover:underline"
        >
          ← Back to Store
        </Link>

        <h1 className="mb-2 mt-6 text-3xl font-bold text-gray-900">
          My Orders
        </h1>

        <p className="mb-8 text-gray-600">
          View and track your purchases from Local Handicraft Store.
        </p>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {!error && orders.length === 0 && (
          <section className="rounded-lg bg-white p-8 text-center shadow">
            <h2 className="text-xl font-bold text-gray-800">
              No Orders Found
            </h2>

            <p className="mt-3 text-gray-600">
              You have not placed any orders yet.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white hover:bg-amber-900"
            >
              Start Shopping
            </Link>
          </section>
        )}

        {!error && orders.length > 0 && (
          <section className="space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg bg-white p-6 shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Order #{order.id}
                    </h2>

                    <p className="mt-2 text-sm text-gray-600">
                      Order Date:{" "}
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-100 px-4 py-2 font-semibold text-yellow-800">
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                  <p className="text-lg font-bold text-gray-900">
                    Total:{" "}
                    {Number(order.total).toLocaleString("en-RW")} RWF
                  </p>

                  <Link
                    href={`/orders/${order.id}`}
                    className="rounded-lg bg-amber-800 px-5 py-3 font-semibold text-white hover:bg-amber-900"
                  >
                    View Order Details
                  </Link>
                </div>
              </div>
            ))}
          </section>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-block rounded-lg border border-amber-800 px-6 py-3 font-semibold text-amber-800 hover:bg-amber-50"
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
