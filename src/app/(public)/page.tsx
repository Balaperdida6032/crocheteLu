import Link from "next/link";

import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = createServerSupabaseClient();
  const {
    data: featuredProducts,
  } = await supabase
    .from("products")
    .select(
      `id, title, price, created_at,
      category:categories(name),
      images:product_images(url, is_cover, sort_order)`
    )
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(3);

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const featuredLikedIds = new Set<string>();

  if (session) {
    const { data: likedRows } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", session.user.id)
      .in(
        "product_id",
        (featuredProducts ?? []).map((product) => product.id)
      );

    likedRows?.forEach((row) => {
      if (row.product_id) {
        featuredLikedIds.add(row.product_id as string);
      }
    });
  }

  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-background via-background to-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 py-24 text-center">
          <span className="rounded-full border border-border bg-background px-4 py-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Hecho a mano en Uruguay
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Indumentaria tejida a crochet
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            Porque todos merecemos cosas �nicas.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/coleccion">Explorar colecci�n</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="destacados" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col gap-4 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Piezas destacadas</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Explor� algunos de nuestros dise�os preferidos. Personalizamos colores y talles a pedido.
          </p>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-3">
          {(featuredProducts ?? []).map((product) => {
            const cover = product.images?.find((image) => image.is_cover) ?? product.images?.[0] ?? null;
            return (
              <ProductCard
                key={product.id}
                productId={product.id}
                category={product.category?.name ?? null}
                href={`/coleccion/${product.id}`}
                imageUrl={cover?.url ?? null}
                price={product.price ?? null}
                title={product.title}
                isLiked={featuredLikedIds.has(product.id)}
                likeRedirectTo="/"
              />
            );
          })}
        </div>
      </section>
    </>
  );
}





