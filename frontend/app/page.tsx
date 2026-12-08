
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiUrl } from "@/lib/api";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
  stock: number;
};

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(apiUrl("/api/products/"), {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load products. Please try again.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Unexpected product data received.");
        }

        setProducts(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading products."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  function formatPrice(price: number | string) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
      return "Price unavailable";
    }

    return `${amount.toLocaleString("en-RW")} RWF`;
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-[#29251f]">

      {/* Hero section */}
      <section className="bg-[#123d32] text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center sm:py-28">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#e6ad45]">
            Authentic Rwandan Handicrafts
          </p>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Handmade Treasures.
            <span className="block text-[#e6ad45]">
              Authentic Rwandan Culture.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-emerald-50">
            Discover beautiful handmade products that celebrate
            Rwandan creativity, tradition, and craftsmanship.
          </p>

          <Link
            href="#products"
            className="mt-9 inline-block rounded-xl bg-[#e6ad45] px-8 py-4 font-bold text-[#263b30] shadow-lg transition hover:bg-[#f2c46b]"
          >
            Explore Products
          </Link>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-6 py-14 text-center">
        <h2 className="text-3xl font-bold text-[#123d32]">
          Discover Local Handicrafts
        </h2>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
          Support local artisans and explore unique handmade
          creations inspired by Rwanda&apos;s rich cultural heritage.
        </p>
      </section>

      {/* Products */}
      <section
        id="products"
        className="mx-auto max-w-7xl px-6 pb-20"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-[#123d32]">
              Our Products
            </h2>

            <p className="mt-2 text-gray-600">
              Explore our collection of handmade treasures.
            </p>
          </div>
        </div>

        {loading && (
          <p className="py-12 text-center text-gray-600">
            Loading products...
          </p>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {error}

            <button
              onClick={() => window.location.reload()}
              className="ml-2 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-700">
              No products are available yet.
            </p>

            <p className="mt-2 text-gray-500">
              Please check again later.
            </p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-64 items-center justify-center bg-[#eee9dc]">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-500">
                      Product image unavailable
                    </span>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#123d32]">
                    {product.name}
                  </h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-gray-600">
                    {product.description ||
                      "Handmade with care by a local artisan."}
                  </p>

                  <p className="mt-4 text-lg font-extrabold text-[#9a682b]">
                    {formatPrice(product.price)}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    {product.stock > 0
                      ? `${product.stock} available`
                      : "Currently out of stock"}
                  </p>

                  <Link
                    href={`/products/${product.id}`}
                    className="mt-5 block rounded-xl bg-[#123d32] px-5 py-3 text-center font-semibold text-white transition hover:bg-[#195644]"
                  >
                    View Product
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-[#123d32] px-6 py-8 text-center text-white">
        <p className="text-sm text-emerald-100">
          Celebrating Rwandan culture through local craftsmanship.
        </p>

        <p className="mt-3 text-sm font-semibold text-[#e6ad45]">
          Developed by NIYONSENGA Ange Carine
        </p>

        <p className="mt-2 text-xs text-emerald-100">
          © 2026 Local Handicraft Showcase Store. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
