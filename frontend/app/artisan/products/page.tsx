
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { apiUrl } from "@/lib/api";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number | string;
  image_url?: string | null;
  stock: number;
};

export default function ArtisanProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
          setError("Please log in with your artisan account.");
          return;
        }

        const response = await fetch(
          apiUrl("/api/products/artisan/my-products/"),
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load your products."
          );
        }

        setProducts(data);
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

    loadProducts();
  }, []);

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingId(product.id);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error("Please log in with your artisan account.");
      }

      const response = await fetch(
        apiUrl(`/api/products/${product.id}/`),
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to delete this product."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter((item) => item.id !== product.id)
      );

      setMessage(result.message || "Product deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-gray-800">
      <header className="bg-[#123d32] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">
              🧺 Local Handicraft Store
            </h1>
            <p className="text-emerald-100 text-sm mt-1">
              Artisan Product Management
            </p>
          </div>

          <Link
            href="/artisan"
            className="bg-[#e6ad45] hover:bg-[#f2c46b] text-[#263b30] font-bold px-6 py-3 rounded-xl"
          >
            ← Artisan Dashboard
          </Link>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 pt-10">
        <div className="rounded-3xl bg-gradient-to-r from-[#164e3d] via-[#28765b] to-[#b66b42] p-8 md:p-12 text-white shadow-xl">
          <p className="text-yellow-200 font-semibold uppercase tracking-widest text-sm">
            Your Collection
          </p>

          <h2 className="text-3xl md:text-4xl font-extrabold mt-3">
            Manage Your Products
          </h2>

          <p className="mt-4 text-emerald-50 max-w-2xl leading-relaxed">
            Organise your handmade products, monitor available stock
            and showcase the beauty of Rwandan craftsmanship.
          </p>

          <div className="mt-6 inline-block bg-white/15 border border-white/30 rounded-full px-5 py-2 text-sm">
            ✨ Made with creativity and culture
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-7">
          <div>
            <h2 className="text-2xl font-bold text-[#164e3d]">
              My Handmade Products
            </h2>
            <p className="text-gray-500 mt-1">
              Only products belonging to your artisan account are shown.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/artisan/products/add"
              className="bg-[#176344] text-white px-5 py-3 rounded-xl font-bold hover:bg-[#123d32]"
            >
              + Add Product
            </Link>

            <div className="bg-[#176344] text-white px-5 py-3 rounded-xl font-bold">
              {products.length} Products
            </div>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
            {message}
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl p-10 text-center shadow">
            Loading your products...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center shadow-md">
            <div className="text-6xl mb-4">🧺</div>
            <h3 className="text-2xl font-bold text-[#164e3d]">
              No Products Yet
            </h3>
            <p className="text-gray-500 mt-3">
              You have not added any products yet.
            </p>
            <Link
              href="/artisan/products/add"
              className="inline-block mt-6 rounded-xl bg-[#176344] px-6 py-3 font-bold text-white"
            >
              Add Your First Product
            </Link>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <article
                key={product.id}
                className="bg-white rounded-3xl shadow-md hover:shadow-xl transition overflow-hidden border border-gray-100"
              >
                <div className="h-80 md:h-96 bg-gradient-to-br from-[#e9e3d2] to-[#d7e7dc] flex items-center justify-center overflow-hidden">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-contain p-3"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="text-7xl">🧺</span>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-extrabold text-[#164e3d]">
                    {product.name}
                  </h3>

                  <p className="text-gray-500 text-sm mt-2 min-h-10">
                    {product.description || "Handmade local product"}
                  </p>

                  <div className="mt-5 flex justify-between items-center gap-2 flex-wrap">
                    <span className="text-[#bd653c] font-extrabold text-xl">
                      {Number(product.price).toLocaleString("en-RW")} RWF
                    </span>

                    <span className="bg-[#eaf4ed] text-[#176344] px-3 py-2 rounded-full text-sm font-bold">
                      Stock: {product.stock}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 mt-5 pt-4">
                    <p className="text-gray-400 text-xs">
                      Product ID: {product.id}
                    </p>

                    <div className="mt-4 flex gap-3">
                      <Link
                        href={`/artisan/products/${product.id}/edit`}
                        className="flex-1 rounded-lg bg-[#176344] px-4 py-3 text-center font-bold text-white hover:bg-[#123d32]"
                      >
                        Edit Product
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={deletingId !== null}
                        className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === product.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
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
