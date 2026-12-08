
import Link from "next/link";
import { notFound } from "next/navigation";
import PlaceOrder from "../components/PlaceOrder";
import { apiUrl } from "@/lib/api";

export const instant = false;

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
  stock: number;
};

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let response;

  try {
    response = await fetch(
      apiUrl(`/api/products/${id}/`),
      { cache: "no-store" }
    );
  } catch {
    return notFound();
  }

  if (!response.ok) {
    return notFound();
  }

  const product: Product = await response.json();

  return (
    <main className="min-h-screen bg-[#faf8f3] text-[#29251f]">
      <header className="border-b border-[#e8dfd1] bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-2xl font-bold text-[#75502e]">
            Local Handicraft Store
          </h1>

          <Link href="/" className="font-semibold text-[#75502e]">
            Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/#products"
          className="font-semibold text-[#75502e] hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="mt-8 grid gap-10 md:grid-cols-2">

          <div>
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-80 w-full rounded-xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-xl bg-[#eee4d5] text-8xl">
                🧺
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#a66b35]">
              Handmade Local Product
            </p>

            <h2 className="text-3xl font-bold">
              {product.name}
            </h2>

            <p className="mt-5 leading-7 text-gray-600">
              {product.description || "Handmade local craft product."}
            </p>

            <p className="mt-6 text-3xl font-bold text-[#75502e]">
              {Number(product.price).toLocaleString("en-RW")} RWF
            </p>

            <p className="mt-4 text-gray-600">
              Available stock: {product.stock}
            </p>

            <p className="mt-3 text-sm text-gray-500">
              Product ID: {product.id}
            </p>

            {/* Customer ordering component */}
            <PlaceOrder
              productId={product.id}
              stock={product.stock}
            />

            <Link
              href="/#products"
              className="mt-8 rounded-lg bg-[#75502e] px-6 py-3 text-center font-semibold text-white hover:bg-[#5e3e24]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#29251f] px-6 py-8 text-center text-white">
        <h2 className="text-xl font-bold">
          Local Handicraft Store
        </h2>

        <p className="mt-2 text-sm text-gray-300">
          Supporting local artisans and handmade creativity.
        </p>

        <p className="mt-4 text-sm font-semibold text-[#e8c99f]">
          Developed by NIYONSENGA Ange Carine
        </p>

        <p className="mt-3 text-xs text-gray-400">
          © 2026 Local Handicraft Showcase Store
        </p>
      </footer>
    </main>
  );
}
