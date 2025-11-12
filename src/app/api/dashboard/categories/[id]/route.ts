import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/lib/auth";
import { createRouteSupabaseClient } from "@/lib/supabase/route";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const supabase = await createRouteSupabaseClient();
  
  // Verificar si hay productos asociados a esta categoría
  const { count } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("category_id", id);

  if (count && count > 0) {
    return NextResponse.json(
      { error: `No se puede eliminar la categoría porque tiene ${count} producto(s) asociado(s)` },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/dashboard/categories");
  revalidatePath("/dashboard/products");

  return NextResponse.json({ success: true });
}

