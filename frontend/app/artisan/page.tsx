
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function ArtisanDashboard() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    async function checkArtisan() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      const role = session.user.user_metadata?.role;

      setAuthorized(role === "artisan");
      setLoading(false);
    }

    checkArtisan();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f6ef] flex items-center justify-center">
        <p className="text-[#123d32] font-semibold">
          Checking your account...
        </p>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#f8f6ef] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-[#123d32]">
          Artisan Access Required
        </h1>
        <p className="mt-3 text-gray-600">
          Please sign in using an artisan account to access this dashboard.
        </p>
        <Link
          href="/login"
          className="mt-6 bg-[#123d32] text-white px-6 py-3 rounded-xl font-bold"
        >
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-gray-800">
      <header className="bg-[#123d32] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-extrabold">
            Local Handicraft Store
          </h1>
          <p className="text-emerald-100 mt-2">
            Welcome to your Artisan Dashboard
          </p>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-[#123d32]">
            Artisan Dashboard
          </h2>
          <p className="text-gray-600 mt-2">
            Manage your handmade products and customer orders in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/artisan/products"
            className="bg-white p-8 rounded-2xl shadow hover:shadow-lg border border-gray-100 transition"
          >
            <div className="text-4xl mb-4">🧺</div>
            <h3 className="text-xl font-bold text-[#123d32]">
              Product Management
            </h3>
            <p className="text-gray-600 mt-3">
              View, edit and manage your handmade products.
            </p>
            <p className="text-[#b7791f] font-bold mt-5">
              Manage Products →
            </p>
          </Link>

          <Link
            href="/artisan/products/add"
            className="bg-white p-8 rounded-2xl shadow hover:shadow-lg border border-gray-100 transition"
          >
            <div className="text-4xl mb-4">➕</div>
            <h3 className="text-xl font-bold text-[#123d32]">
              Add New Product
            </h3>
            <p className="text-gray-600 mt-3">
              Add a new handmade product to your collection.
            </p>
            <p className="text-[#b7791f] font-bold mt-5">
              Add Product →
            </p>
          </Link>

          <Link
            href="/artisan/orders"
            className="bg-white p-8 rounded-2xl shadow hover:shadow-lg border border-gray-100 transition"
          >
            <div className="text-4xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-[#123d32]">
              Manage Orders
            </h3>
            <p className="text-gray-600 mt-3">
              View customer orders and monitor their status.
            </p>
            <p className="text-[#b7791f] font-bold mt-5">
              View Orders →
            </p>
          </Link>
        </div>
      </section>

      <footer className="bg-[#123d32] text-white py-7 mt-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="font-semibold">
            Local Handicraft Showcase Store
          </p>
          <p className="text-emerald-100 text-sm mt-2">
            Celebrating creativity, culture and Rwandan craftsmanship.
          </p>
          <div className="border-t border-white/20 mt-5 pt-5 text-sm text-emerald-100">
            Developed by NIYONSENGA Ange Carine
          </div>
        </div>
      </footer>
    </main>
  );
}
