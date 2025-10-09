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

  const parsed = payloadSchema.safeParse({
    ...json,
    price: typeof json.price === "number" ? json.price : Number(json.price),
    category_id: json.category_id ?? null,
    description: json.description ?? null,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const supabase = await createRouteSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/dashboard/products/${id}/edit`);

  return NextResponse.json({ product: data }, { status: 200 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const check = await requireAdminSession();
  if (check.response) {
    return check.response;
  }

  const supabase = await createRouteSupabaseClient();

  // Primero obtener todas las imágenes del producto
  const { data: images, error: imagesError } = await supabase
    .from("product_images")
    .select("id, url")
    .eq("product_id", id);

  if (imagesError) {
    console.error("Error fetching product images:", imagesError);
  }

  // Eliminar las imágenes de la tabla product_images primero
  if (images && images.length > 0) {
    const { error: deleteImagesError } = await supabase
      .from("product_images")
      .delete()
      .eq("product_id", id);

    if (deleteImagesError) {
      console.error("Error deleting images from database:", deleteImagesError);
    } else {
      console.log(`Successfully deleted ${images.length} image records from database`);
    }
  }

  // Eliminar el producto
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // Eliminar las imágenes de Storage si existen
  if (images && images.length > 0) {
    const bucket = process.env.SUPABASE_PRODUCTS_BUCKET ?? 
                   process.env.NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET ?? 
                   "product-images";

    try {
      // Usar el cliente admin para eliminar archivos de Storage
      const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
      const adminClient = createSupabaseAdminClient();
      
      // Extraer el path del URL sin incluir el bucket
      // Formato: https://domain.com/storage/v1/object/public/product-images/products/uuid/imagen.jpg
      // Resultado esperado: products/uuid/imagen.jpg
      const pathsToDelete = images
        .map(img => {
          const urlParts = img.url.split('/storage/v1/object/public/');
          if (urlParts.length > 1) {
            const fullPath = urlParts[1]; // "product-images/products/uuid/imagen.jpg"
            // Remover el bucket del path
            const pathWithoutBucket = fullPath.replace(`${bucket}/`, '');
            return pathWithoutBucket; // "products/uuid/imagen.jpg"
          }
          return null;
        })
        .filter((path): path is string => Boolean(path));

      if (pathsToDelete.length > 0) {
        console.log(`Attempting to delete ${pathsToDelete.length} images from bucket "${bucket}":`, pathsToDelete);
        
        const { error: storageError } = await adminClient.storage
          .from(bucket)
          .remove(pathsToDelete);

        if (storageError) {
          console.error("Error deleting images from storage:", storageError);
          // Intentar con el cliente normal como fallback
          try {
            const { error: fallbackError } = await supabase.storage
              .from(bucket)
              .remove(pathsToDelete);
            
            if (fallbackError) {
              console.error("Fallback storage deletion also failed:", fallbackError);
            } else {
              console.log(`Successfully deleted ${pathsToDelete.length} images from storage (fallback)`);
            }
          } catch (fallbackError) {
            console.error("Fallback storage deletion failed:", fallbackError);
          }
        } else {
          console.log(`Successfully deleted ${pathsToDelete.length} images from storage`);
        }
      } else {
        console.log("No valid paths found to delete from storage");
      }
    } catch (adminError) {
      console.error("Error creating admin client for storage deletion:", adminError);
      // Intentar con el cliente normal como fallback
      try {
        const pathsToDelete = images
          .map(img => {
            const urlParts = img.url.split('/storage/v1/object/public/');
            if (urlParts.length > 1) {
              const fullPath = urlParts[1];
              const pathWithoutBucket = fullPath.replace(`${bucket}/`, '');
              return pathWithoutBucket;
            }
            return null;
          })
          .filter((path): path is string => Boolean(path));

        if (pathsToDelete.length > 0) {
          console.log(`Attempting fallback deletion from bucket "${bucket}":`, pathsToDelete);
          const { error: storageError } = await supabase.storage
            .from(bucket)
            .remove(pathsToDelete);

          if (storageError) {
            console.error("Error deleting images from storage (fallback):", storageError);
          } else {
            console.log(`Successfully deleted ${pathsToDelete.length} images from storage (fallback)`);
          }
        }
      } catch (fallbackError) {
        console.error("Fallback storage deletion failed:", fallbackError);
      }
    }
  }

  revalidatePath("/dashboard/products");

  return NextResponse.json({ success: true }, { status: 200 });
}
