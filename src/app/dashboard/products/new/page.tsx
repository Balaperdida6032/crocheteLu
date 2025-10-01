import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/dashboard/product-form";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function NewProductPage() {
  const supabase = await createServerSupabaseClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name", { ascending: true });

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard/products">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Nuevo producto</h1>
          <p className="text-sm text-muted-foreground">
            Completa la informacion para publicarla en el catalogo.
          </p>
        </div>
      </div>

      <ProductForm categories={categories ?? []} mode="create" />
    </div>
  );
}
