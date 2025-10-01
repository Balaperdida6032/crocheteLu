import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGallery } from "@/components/product/product-gallery";
import { Button } from "@/components/ui/button";
import { MainFooter } from "@/components/layout/main-footer";
import { MainHeader } from "@/components/layout/main-header";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const priceFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "598091656595";

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      `id, title, description, price, created_at,
      category:categories(name),
      images:product_images(url, is_cover, sort_order)`
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error || !product) {
    notFound();
  }

  const gallery = (product.images ?? []).filter((image) => Boolean(image?.url));

  let liked = false;

  if (session) {
    const { data: likeRow } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", session.user.id)
      .eq("product_id", product.id)
      .maybeSingle();

    liked = Boolean(likeRow);
  }

  const priceLabel =
    product.price !== null && product.price !== undefined
      ? priceFormatter.format(product.price)
      : "Consultar";

  const whatsappMessage = encodeURIComponent(
    `Hola! Me interesa el producto "${product.title}" (${priceLabel}).`
  );

  const whatsappUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, "")}?text=${whatsappMessage}`
    : `https://wa.me/?text=${whatsappMessage}`;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MainHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
        <Button asChild className="w-fit" variant="ghost">
          <Link href="/coleccion">{"<-"} Volver a la coleccion</Link>
        </Button>

        <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
          <ProductGallery
            images={gallery}
            initialLiked={liked}
            likeRedirectTo={`/coleccion/${product.id}`}
            productId={product.id}
          />

          <aside className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight">{product.title}</h1>
              {product.category?.name ? (
                <p className="text-sm text-muted-foreground">Categoria: {product.category.name}</p>
              ) : null}
              <p className="text-2xl font-semibold text-primary">{priceLabel}</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Descripcion</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">
                {product.description ?? "Este producto aun no tiene descripcion detallada."}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Te interesa?</h2>
              <p className="text-sm text-muted-foreground">
                Contanos por WhatsApp para coordinar tu pedido personalizado.
              </p>
              <Button asChild className="w-full rounded-xl bg-primary text-white hover:bg-primary/90" size="lg">
                <Link href={whatsappUrl} rel="noopener noreferrer" target="_blank">
                  Me interesa
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </main>
      <MainFooter />
    </div>
  );
}