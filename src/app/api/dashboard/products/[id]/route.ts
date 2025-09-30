import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdminSession } from "@/lib/auth";
import { createRouteSupabaseClient } from "@/lib/supabase/route";

const payloadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().nullable().optional(),
  price: z.number().nonnegative(),
  active: z.boolean(),
  category_id: z.string().uuid().nullable().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const json = await request.json().catch(() => null);
  if (!json) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse({
    ...json,
    price: typeof json.price === "number" ? json.price : Number(json.price),
    category_id: json.category_id ?? null,
    description: json.description ?? null,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = createRouteSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .update(parsed.data)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/dashboard/products/${params.id}/edit`);

  return NextResponse.json({ product: data }, { status: 200 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const supabase = createRouteSupabaseClient();
  const { error } = await supabase.from("products").delete().eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/dashboard/products");

  return NextResponse.json({ success: true }, { status: 200 });
}
