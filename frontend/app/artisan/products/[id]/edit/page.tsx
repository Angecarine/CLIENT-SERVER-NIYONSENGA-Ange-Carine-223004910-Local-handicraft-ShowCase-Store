
import { Suspense } from "react";
import EditProductForm from "./EditProductForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function EditProductContent({ params }: PageProps) {
  const { id } = await params;

  return <EditProductForm productId={id} />;
}

export default function EditProductPage({
  params,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f8f6ef] p-10 text-center">
          Loading edit product page...
        </main>
      }
    >
      <EditProductContent params={params} />
    </Suspense>
  );
}