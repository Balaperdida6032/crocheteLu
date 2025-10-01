import { NextResponse } from "next/server";

import { createRouteSupabaseClient } from "@/lib/supabase/route";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createRouteSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const like = Boolean(body.like);
  const productId = id;

  if (!productId) {
    return NextResponse.json({ error: "Missing product id" }, { status: 400 });
  }

  if (like) {
    const { error } = await supabase
      .from("product_likes")
      .upsert({ product_id: productId, user_id: session.user.id }, { onConflict: "product_id,user_id" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ liked: true });
  }

  const { error } = await supabase
    .from("product_likes")
    .delete()
    .eq("product_id", productId)
    .eq("user_id", session.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ liked: false });
}