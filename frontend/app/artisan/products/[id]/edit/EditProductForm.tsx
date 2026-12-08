
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../../../lib/supabase";
import { apiUrl } from "@/lib/api";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  image_url?: string | null;
};

export default function EditProductForm({
  productId,
}: {
  productId: string;
}) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        const response = await fetch(
          apiUrl(`/api/products/${productId}/`),
          { cache: "no-store" }
        );

        const data: Product = await response.json();

        if (!response.ok) {
          throw new Error("Unable to load this product.");
        }

        setName(data.name || "");
        setDescription(data.description || "");
        setPrice(String(data.price ?? ""));
        setStock(String(data.stock ?? ""));
        setImageUrl(data.image_url || "");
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

    loadProduct();
  }, [productId]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!name.trim()) {
      setError("Please enter the product name.");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError("Enter a valid stock quantity.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error("Please log in with your artisan account.");
      }

      const response = await fetch(
        apiUrl(`/api/products/${productId}/`),
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim(),
            price: numericPrice,
            stock: numericStock,
            image_url: imageUrl.trim() || null,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update the product."
        );
      }

      setMessage("Product updated successfully.");

      setTimeout(() => {
        router.push("/artisan/products");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f6ef] p-10 text-center">
        Loading product details...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-gray-800">
      <header className="bg-[#123d32] px-6 py-6 text-white">
        <div className="mx-auto flex max-w-4xl justify-between items-center gap-4">
          <h1 className="text-2xl font-extrabold">
            🧺 Edit Product
          </h1>
          <Link
            href="/artisan/products"
            className="rounded-lg bg-[#e6ad45] px-4 py-2 font-bold text-[#263b30]"
          >
            Back to Products
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-2xl bg-white p-8 shadow-lg">
          <h2 className="mb-6 text-2xl font-bold text-[#164e3d]">
            Update Product Information
          </h2>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block font-semibold">
                Product Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Price (RWF)
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Available Stock
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Product Image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#176344] px-6 py-4 font-bold text-white hover:bg-[#123d32] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Product Changes"}
            </button>
          </form>
        </div>
      </section>

      <footer className="bg-[#123d32] py-6 text-center text-white">
        <p>Developed by NIYONSENGA Ange Carine</p>
      </footer>
    </main>
  );
}
