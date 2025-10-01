import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/dashboard/product-form";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface PageProps {
  params: { id: string };
}

export default async function EditProductPage({ params }: PageProps) {
  const supabase = await createServerSupabaseClient();

  const [{ data: categories }, { data: product, error }] = await Promise.all([
    supabase.from("categories").select("id, name").order("name", { ascending: true }),
    supabase
      .from("products")
      .select(
        `id, title, description, price, active, category_id, images:product_images(id, url, is_cover, sort_order)`,
      )
      .eq("id", params.id)
      .single(),
  ]);

  if (error || !product) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard/products">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Editar producto</h1>
          <p className="text-sm text-muted-foreground">
            Actualiza la informacion, precio, disponibilidad e imagenes.
          </p>
        </div>
      </div>

      <ProductForm
        categories={categories ?? []}
        defaultValues={{
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          active: product.active,
          category_id: product.category_id,
          images: product.images ?? [],
        }}
        mode="edit"
      />
    </div>
  );
}
