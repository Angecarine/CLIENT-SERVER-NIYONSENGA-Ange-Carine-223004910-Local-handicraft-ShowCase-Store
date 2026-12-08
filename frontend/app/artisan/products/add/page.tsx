
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../../lib/supabase";
import { apiUrl } from "@/lib/api";

export default function AddProductPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [stock, setStock] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error("Please log in with your artisan account.");
      }

      const response = await fetch(apiUrl("/api/products/"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          price,
          image_url: imageUrl || null,
          stock: Number(stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : JSON.stringify(data)
        );
      }

      setSuccess("Product added successfully!");

      setName("");
      setDescription("");
      setPrice("");
      setImageUrl("");
      setStock("0");

      setTimeout(() => {
        router.push("/artisan/products");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add product."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f6ef] text-gray-800">
      <header className="bg-[#123d32] text-white px-6 py-6">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold">
              🧺 Local Handicraft Store
            </h1>
            <p className="text-emerald-100 text-sm">
              Add a Handmade Product
            </p>
          </div>

          <Link
            href="/artisan/products"
            className="bg-[#e6ad45] text-[#263b30] font-bold px-5 py-3 rounded-xl"
          >
            ← My Products
          </Link>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-6 py-12">
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <h2 className="text-3xl font-extrabold text-[#164e3d]">
            Add New Product
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Enter the details of your handmade product below.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-5">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-semibold mb-2">
                Product Name
              </label>
              <input
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Example: Traditional Rwandan Basket"
                className="w-full border border-gray-300 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Product Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your handmade product..."
                rows={4}
                className="w-full border border-gray-300 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Price (RWF)
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="15000"
                className="w-full border border-gray-300 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Product Image URL (Optional)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/product.jpg"
                className="w-full border border-gray-300 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">
                Available Stock
              </label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full border border-gray-300 rounded-xl p-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#176344] hover:bg-[#123d32] disabled:opacity-50 text-white font-bold py-4 rounded-xl transition"
            >
              {loading ? "Saving Product..." : "Add Product"}
            </button>
          </form>
        </div>
      </section>

      <footer className="bg-[#123d32] text-white text-center py-6">
        <p className="font-semibold">
          Local Handicraft Showcase Store
        </p>
        <p className="text-emerald-100 text-sm mt-2">
          Developed by NIYONSENGA Ange Carine
        </p>
      </footer>
    </main>
  );
}
