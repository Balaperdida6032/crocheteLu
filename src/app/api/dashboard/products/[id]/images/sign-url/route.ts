import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdminSession } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const payloadSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
});

const bucket = process.env.SUPABASE_PRODUCTS_BUCKET ?? "product-images";

export async function POST(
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

  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const adminClient = createSupabaseAdminClient();
  const sanitizedName = parsed.data.fileName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const objectPath = `products/${params.id}/${crypto.randomUUID()}-${sanitizedName}`;

  const { data, error } = await adminClient.storage
    .from(bucket)
    .createSignedUploadUrl(objectPath, 60 * 10, {
      contentType: parsed.data.contentType,
    });

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Unable to get signed url" }, { status: 400 });
  }

  const { data: publicUrlData } = adminClient.storage
    .from(bucket)
    .getPublicUrl(objectPath);

  return NextResponse.json(
    {
      uploadUrl: data.signedUrl,
      token: data.token,
      path: objectPath,
      publicUrl: publicUrlData.publicUrl,
    },
    { status: 200 },
  );
}
