
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  customer_id: number;
  status?: string;
  total_amount?: number | string;
  total?: number | string;
  created_at?: string;
  items?: OrderItem[];
};

export default function ArtisanOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        // Get the logged-in user's session.
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (!session?.access_token) {
          throw new Error(
            "Please log in with your artisan account."
          );
        }

        // Send request to Django API.
        const response = await fetch(
          apiUrl("/api/orders/artisan/"),
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            cache: "no-store",
          }
        );

        // Read the response as text first.
        const responseText = await response.text();

        // Check whether the server returned JSON.
        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error(
            `The server returned HTML instead of JSON. HTTP status: ${response.status}. Check the Django API URL and server.`
          );
        }

        if (!response.ok) {
          throw new Error(
            data.error ||
            data.detail ||
            `Unable to load orders. HTTP ${response.status}`
          );
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "The server returned an unexpected orders format."
          );
        }

        if (active) {
          setOrders(data);
        }

      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading orders."
          );
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  function formatMoney(value: number | string | undefined) {
    return (
      Number(value ?? 0).toLocaleString("en-RW", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) + " RWF"
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-gray-800">

      {/* Header */}
      <header className="bg-[#123d32] text-white px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between gap-4 items-center">

          <div>
            <h1 className="text-2xl font-extrabold">
              🧺 Artisan Order Management
            </h1>

            <p className="text-emerald-100 text-sm mt-1">
              View orders containing your handmade products
            </p>
          </div>

          <Link
            href="/artisan"
            className="bg-[#e6ad45] text-[#263b30] font-bold px-5 py-3 rounded-xl hover:bg-yellow-400"
          >
            ← Back to Dashboard
          </Link>

        </div>
      </header>

      {/* Main content */}
      <section className="max-w-6xl mx-auto px-6 py-10">

        <h2 className="text-3xl font-extrabold text-[#164e3d]">
          Customer Orders
        </h2>

        <p className="text-gray-500 mt-2">
          Review customer orders for your products.
        </p>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl p-8 mt-7 text-center shadow">
            Loading orders...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 mt-7">
            <h3 className="font-bold mb-2">
              Unable to load orders
            </h3>

            <p>{error}</p>
          </div>
        )}

        {/* Empty orders */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white rounded-2xl p-10 mt-7 text-center shadow">

            <div className="text-5xl mb-4">
              📦
            </div>

            <h3 className="text-xl font-bold text-[#164e3d]">
              No Orders Found
            </h3>

            <p className="text-gray-500 mt-2">
              Orders containing your products will appear here.
            </p>

          </div>
        )}

        {/* Orders list */}
        {!loading && !error && orders.length > 0 && (
          <div className="grid gap-5 mt-7">

            <p className="font-semibold text-[#164e3d]">
              {orders.length} customer order(s) found
            </p>

            {orders.map((order) => (

              <article
                key={order.id}
                className="bg-white rounded-2xl p-6 shadow border border-gray-100"
              >

                {/* Order heading */}
                <div className="flex flex-wrap justify-between gap-3">

                  <div>
                    <h3 className="text-xl font-bold text-[#164e3d]">
                      Order #{order.id}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Customer ID: {order.customer_id}
                    </p>

                    {order.created_at && (
                      <p className="text-sm text-gray-500 mt-1">
                        Date: {new Date(order.created_at).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <span className="bg-yellow-100 text-yellow-800 rounded-full px-4 py-2 text-sm font-bold">
                    {order.status || "Pending"}
                  </span>

                </div>

                {/* Products */}
                <div className="mt-5 border-t pt-4">

                  <h4 className="font-bold text-[#164e3d] mb-3">
                    Products in this order
                  </h4>

                  {order.items && order.items.length > 0 ? (

                    order.items.map((item) => (

                      <div
                        key={item.id}
                        className="flex flex-wrap justify-between gap-3 bg-gray-50 rounded-xl p-4 mb-3"
                      >

                        <div>
                          <p className="font-semibold">
                            {item.product_name || `Product #${item.product_id}`}
                          </p>

                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-semibold">
                          {formatMoney(
                            Number(item.unit_price) * item.quantity
                          )}
                        </p>

                      </div>

                    ))

                  ) : (

                    <p className="text-gray-500">
                      No product details available.
                    </p>

                  )}

                </div>

                {/* Order total */}
                <div className="mt-4 border-t pt-4 text-right">

                  <p className="text-sm text-gray-500">
                    Total order amount
                  </p>

                  <p className="text-xl font-extrabold text-[#164e3d]">
                    {formatMoney(order.total_amount ?? order.total)}
                  </p>

                </div>

              </article>

            ))}

          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="bg-[#123d32] text-white text-center py-6 mt-10">

        <p>
          Local Handicraft Showcase Store
        </p>

        <p className="text-emerald-100 text-sm mt-2">
          Developed by NIYONSENGA Ange Carine
        </p>

      </footer>

    </main>
  );
}
