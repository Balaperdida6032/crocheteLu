import { redirect } from "next/navigation";

import { ProductCard } from "@/components/product/product-card";
import { ProfileForm } from "@/components/profile/profile-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type LikedProduct = {
  id: string;
  title: string;
  price: number | null;
  category: { name: string | null } | null;
  images: Array<{ url: string; is_cover: boolean | null; sort_order: number | null }> | null;
};

export default async function ProfilePage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/profile");
  }

  const user = session.user;

  let likedProducts: LikedProduct[] = [];

  try {
    const { data: likesRows, error: likesError } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", user.id);

    if (!likesError && likesRows?.length) {
      const productIds = Array.from(
        new Set(likesRows.map((like) => like.product_id).filter((id): id is string => Boolean(id)))
      );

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
    }
  } catch {
    likedProducts = [];
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Tu cuenta</p>
        <h1 className="text-3xl font-semibold tracking-tight">Perfil</h1>
        <p className="text-sm text-muted-foreground">
          Edita tus datos visibles y actualiza tu foto de perfil para el panel.
        </p>
      </header>
      <ProfileForm
        email={user.email ?? ""}
        initialAvatar={(user.user_metadata?.avatar_url as string | undefined) ?? null}
        initialBio={(user.user_metadata?.bio as string | undefined) ?? ""}
        initialDisplayName={(user.user_metadata?.display_name as string | undefined) ?? ""}
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Tus me gusta</h2>
          <p className="text-sm text-muted-foreground">
            Productos que marcaste como favoritos en la coleccion.
          </p>
        </div>
        {likedProducts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {likedProducts.map((product) => {
              const cover = product.images?.find((image) => image.is_cover) ?? product.images?.[0] ?? null;
              return (
                <ProductCard
                  key={product.id}
                  category={product.category?.name ?? null}
                  href={`/coleccion/${product.id}`}
                  imageUrl={cover?.url ?? null}
                  price={product.price}
                  title={product.title}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Todavia no marcaste productos como me gusta.
          </p>
        )}
      </section>
    </div>
  );
}


