import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdminSession } from "@/lib/auth";
import { createRouteSupabaseClient } from "@/lib/supabase/route";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const insertSchema = z.object({
  url: z.string().min(1),
  path: z.string().min(1).optional(),
  isCover: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

const bucket =
  process.env.SUPABASE_PRODUCTS_BUCKET ??
  process.env.NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET ??
  "product-images";

const getStorageClient = async () => {
  try {
    const client = createSupabaseAdminClient();
    return { client, usingServiceRole: true as const };
  } catch (error) {
    const fallback = await createRouteSupabaseClient();
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "Using session-based Supabase client for storage operations:",
        (error as Error).message,
      );
    }
    return { client: fallback, usingServiceRole: false as const };
  }
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const json = await request.json().catch(() => null);
  if (!json) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = insertSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = await createRouteSupabaseClient();

  if (parsed.data.isCover) {
    await supabase
      .from("product_images")
      .update({ is_cover: false })
      .eq("product_id", id);
  }

  const { data, error } = await supabase
    .from("product_images")
    .insert({
      product_id: id,
      url: parsed.data.url,
      is_cover: parsed.data.isCover ?? false,
      sort_order: parsed.data.sortOrder ?? 0,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath(`/dashboard/products/${id}/edit`);

  return NextResponse.json({ image: data }, { status: 201 });
}

const deleteSchema = z.object({
  path: z.string().min(1).optional(),
});

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const { searchParams } = new URL(request.url);
  const imageId = searchParams.get("imageId");
  if (!imageId) {
    return NextResponse.json({ error: "Missing imageId" }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = await createRouteSupabaseClient();

  const { data: image, error: fetchError } = await supabase
    .from("product_images")
    .select("*")
    .eq("id", imageId)
    .single();

  if (fetchError || !image) {
    return NextResponse.json({ error: fetchError?.message ?? "Image not found" }, { status: 404 });
  }

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const pathToDelete = parsed.data.path;
  if (pathToDelete) {
    const { client: storageClient, usingServiceRole } = await getStorageClient();
    const { error: removeError } = await storageClient.storage
      .from(bucket)
      .remove([pathToDelete]);

    if (removeError) {
      const fallbackMessage = usingServiceRole
        ? removeError.message
        : `${removeError.message}. Configura SUPABASE_SERVICE_ROLE_KEY o revisa los permisos del bucket.`;
      return NextResponse.json({ error: fallbackMessage }, { status: 400 });
    }
  }

  revalidatePath(`/dashboard/products/${id}/edit`);

  return NextResponse.json({ success: true }, { status: 200 });
}

const coverSchema = z.object({
  imageId: z.string().uuid(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const json = await request.json().catch(() => null);
  const parsed = coverSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = await createRouteSupabaseClient();

  await supabase
    .from("product_images")
    .update({ is_cover: false })
    .eq("product_id", id);

  const { error } = await supabase
    .from("product_images")
    .update({ is_cover: true })
    .eq("id", parsed.data.imageId)
    .eq("product_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath(`/dashboard/products/${id}/edit`);

  return NextResponse.json({ success: true }, { status: 200 });
}
