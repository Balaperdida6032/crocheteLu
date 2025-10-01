import Link from "next/link";
import { redirect } from "next/navigation";

import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { MainFooter } from "@/components/layout/main-footer";
import { MainHeader } from "@/components/layout/main-header";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function ProfileLikesPage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/profile/likes");
  }

  const { data: likesRows } = await supabase
    .from("product_likes")
    .select("product_id")
    .eq("user_id", session.user.id);

  const productIds = Array.from(
    new Set(likesRows?.map((like) => like.product_id).filter((id): id is string => Boolean(id)) ?? [])
  );

  let likedProducts: Array<{
    id: string;
    title: string;
    price: number | null;
    category: { name: string | null } | null;
    images: Array<{ url: string; is_cover: boolean | null; sort_order: number | null }> | null;
  }> = [];

  if (productIds.length) {
    const { data: likedProductsData } = await supabase
      .from("products")
      .select(
        `id, title, price,
        category:categories(name),
        images:product_images(url, is_cover, sort_order)`
      )
      .in("id", productIds);

    likedProducts = likedProductsData ?? [];
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Tu cuenta</p>
            <h1 className="text-3xl font-semibold tracking-tight">Tus me gusta</h1>
            <p className="text-sm text-muted-foreground">
              Productos que marcaste como favoritos en la coleccion.
            </p>
          </div>
        </div>

        {likedProducts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {likedProducts.map((product) => {
              const cover = product.images?.find((image) => image.is_cover) ?? product.images?.[0] ?? null;
              return (
                <ProductCard
                  key={product.id}
                  productId={product.id}
                  category={product.category?.name ?? null}
                  href={`/coleccion/${product.id}`}
                  imageUrl={cover?.url ?? null}
                  price={product.price}
                  title={product.title}
                  isLiked
                  likeRedirectTo="/profile/likes"
                />
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Todavia no marcaste productos como me gusta.
          </p>
        )}
      </main>
    </div>
  );
}