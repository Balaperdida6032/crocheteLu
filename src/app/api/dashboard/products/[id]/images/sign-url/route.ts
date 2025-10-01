import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminSession } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createRouteSupabaseClient } from "@/lib/supabase/route";

const payloadSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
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

  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { client: storageClient, usingServiceRole } = await getStorageClient();
  const sanitizedName = parsed.data.fileName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const objectPath = `products/${id}/${crypto.randomUUID()}-${sanitizedName}`;

  const { data, error } = await storageClient.storage
    .from(bucket)
    .createSignedUploadUrl(objectPath, { upsert: false });

  if (error || !data) {
    const fallbackMessage = usingServiceRole
      ? "Unable to get signed url"
      : "No se pudo generar la URL de carga. Verifica los permisos del bucket o configura SUPABASE_SERVICE_ROLE_KEY.";
    return NextResponse.json({ error: error?.message ?? fallbackMessage }, { status: 400 });
  }

  const { data: publicUrlData } = storageClient.storage
    .from(bucket)
    .getPublicUrl(objectPath);

  if (!publicUrlData?.publicUrl) {
    return NextResponse.json({ error: "Failed to resolve public URL for uploaded image" }, { status: 500 });
  }

  return NextResponse.json(
    {
      token: data.token,
      path: objectPath,
      publicUrl: publicUrlData.publicUrl,
    },
    { status: 200 },
  );
}
