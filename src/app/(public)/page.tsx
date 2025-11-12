import Link from "next/link";

import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import SplitText from "@/components/ui/split-text";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Heart, Scissors, Circle, Sparkles } from "lucide-react";

export default async function Home() {
  const supabase = await createServerSupabaseClient();
  const {
    data: featuredProducts,
  } = await supabase
    .from("products")
    .select(
      `id, title, price, discount_percentage, created_at,
      category:categories(name),
      images:product_images(url, is_cover, sort_order)`
    )
    .eq("active", true)
    .order("created_at", { ascending: false })
    .order("sort_order", { ascending: true, referencedTable: "product_images" })
    .limit(3);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const featuredLikedIds = new Set<string>();

  if (user) {
    const { data: likedRows } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", user.id)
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
      <section className="relative border-b border-border bg-gradient-to-br from-green-50 via-amber-50 to-stone-50 overflow-hidden">
        {/* Elementos decorativos de fondo */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Patrones de crochet decorativos */}
          <div className="absolute top-16 left-8 animate-fade-in-slow">
            <div className="w-12 h-12 border-3 border-green-200 rounded-full opacity-50"></div>
            <div className="w-8 h-8 border-3 border-amber-200 rounded-full absolute -top-1 -right-1 opacity-40"></div>
          </div>
          
          <div className="absolute top-32 right-12 animate-fade-in-slow" style={{ animationDelay: '0.3s' }}>
            <div className="w-16 h-16 border-3 border-green-300 rounded-full opacity-45"></div>
            <div className="w-6 h-6 border-3 border-amber-200 rounded-full absolute -bottom-1 -left-1 opacity-55"></div>
          </div>
          
          <div className="absolute bottom-20 left-12 animate-fade-in-slow" style={{ animationDelay: '0.6s' }}>
            <div className="w-10 h-10 border-3 border-green-200 rounded-full opacity-40"></div>
            <div className="w-7 h-7 border-3 border-amber-300 rounded-full absolute -top-1 -right-1 opacity-50"></div>
          </div>
          
          <div className="absolute bottom-32 right-8 animate-fade-in-slow" style={{ animationDelay: '0.9s' }}>
            <div className="w-14 h-14 border-3 border-green-300 rounded-full opacity-35"></div>
            <div className="w-5 h-5 border-3 border-amber-200 rounded-full absolute -bottom-1 -right-1 opacity-60"></div>
          </div>

          {/* Iconos de crochet flotantes */}
          <div className="absolute top-1/4 left-1/6 animate-float">
            <Circle className="w-6 h-6 text-green-400 opacity-50" />
          </div>
          
          <div className="absolute top-1/3 right-1/4 animate-float" style={{ animationDelay: '0.5s' }}>
            <Scissors className="w-5 h-5 text-green-500 opacity-40" />
          </div>
          
          <div className="absolute bottom-1/3 left-1/4 animate-float" style={{ animationDelay: '1s' }}>
            <Heart className="w-6 h-6 text-green-600 opacity-45" />
          </div>
          
          <div className="absolute bottom-1/4 right-1/6 animate-float" style={{ animationDelay: '0.7s' }}>
            <Sparkles className="w-5 h-5 text-green-400 opacity-35" />
          </div>
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:gap-8 sm:px-6 sm:py-24">
          <span className="animate-fade-in rounded-full border border-border bg-background px-4 py-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Hecho a mano en Uruguay
          </span>
          <SplitText
            text="Indumentaria tejida a crochet"
            className="text-4xl font-semibold tracking-tight sm:text-5xl"
            delay={100}
            duration={0.6}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 40 }}
            to={{ opacity: 1, y: 0 }}
            threshold={0.1}
            rootMargin="-100px"
            textAlign="center"
            tag="h1"
          />
          <p className="animate-fade-in max-w-2xl text-base text-muted-foreground sm:text-lg" style={{ animationDelay: '0.4s' }}>
            Porque todos merecemos cosas únicas.
          </p>
          <div className="animate-fade-in flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '0.6s' }}>
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <Link href="/coleccion">Explorar colección</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="destacados" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-4 text-center">
          <h2 className="animate-fade-in text-3xl font-semibold tracking-tight">Piezas destacadas</h2>
          <p className="animate-fade-in mx-auto max-w-2xl text-muted-foreground" style={{ animationDelay: '0.2s' }}>
            Explorá algunos de nuestros diseños preferidos. Personalizamos colores y talles a pedido.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {(featuredProducts ?? []).map((product, index) => {
            const cover = product.images?.find((image) => image.is_cover) ?? product.images?.[0] ?? null;
            return (
              <div 
                key={product.id} 
                className="animate-fade-in" 
                style={{ animationDelay: `${0.4 + (index * 0.2)}s` }}
              >
                <ProductCard
                  productId={product.id}
                  category={product.category?.name ?? null}
                  href={`/coleccion/${product.id}`}
                  imageUrl={cover?.url ?? null}
                  price={product.price ?? null}
                  discountPercentage={product.discount_percentage ?? 0}
                  title={product.title}
                  isLiked={featuredLikedIds.has(product.id)}
                  likeRedirectTo="/"
                />
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}





