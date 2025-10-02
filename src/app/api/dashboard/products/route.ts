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

export async function POST(request: Request) {
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const json = await request.json().catch((error) => {
    console.error("Failed to parse JSON:", error);
    return null;
  });
  
  if (!json) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  console.log("Received JSON payload:", JSON.stringify(json, null, 2));

  const processedData = {
    ...json,
    price: typeof json.price === "number" ? json.price : Number(json.price),
    category_id: json.category_id ?? null,
    description: json.description ?? null,
  };

  console.log("Processed data for validation:", JSON.stringify(processedData, null, 2));

  const parsed = payloadSchema.safeParse(processedData);

  if (!parsed.success) {
    console.error("Zod validation failed:", JSON.stringify(parsed.error.flatten(), null, 2));
    return NextResponse.json({ 
      error: "Validation failed", 
      details: parsed.error.flatten().fieldErrors 
    }, { status: 400 });
  }

  console.log("Validation successful, proceeding with insert...");

  const supabase = await createRouteSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    console.error("Supabase insert error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  console.log("Product created successfully:", data);

  revalidatePath("/dashboard/products");

  return NextResponse.json({ product: data }, { status: 201 });
}
