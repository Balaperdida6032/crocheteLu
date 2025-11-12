import Link from "next/link";
import type { Metadata } from "next";

import { ProductCard } from "@/components/product/product-card";
import { CollectionFilters } from "@/components/filters/collection-filters";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Colección de Crochet",
  description: "Explorá nuestra colección completa de prendas de crochet tejidas a mano. Guantes, tops, vestidos, gorras y más. Cada pieza es única y artesanal.",
  keywords: [
    "colección crochet",
    "prendas crochet Uruguay",
    "ropa artesanal",
    "indumentaria tejida a mano",
    "boutique crochet",
    "productos crochet"
  ],
  openGraph: {
    title: "Colección de Crochet | Crochetelu",
    description: "Explorá nuestra colección completa de prendas de crochet tejidas a mano. Cada pieza es única y artesanal.",
    url: "https://crochetelu.com/coleccion",
    images: [
      {
        url: "/coleccion-og.jpg",
        width: 1200,
        height: 630,
        alt: "Colección de Crochet - Crochetelu",
      },
    ],
  },
  twitter: {
    title: "Colección de Crochet | Crochetelu",
    description: "Explorá nuestra colección completa de prendas de crochet tejidas a mano.",
    images: ["/coleccion-twitter.jpg"],
  },
};

const ITEMS_PER_PAGE = 12;

type OrderOption = "recientes" | "precio-asc" | "precio-desc";

type SearchParamsType = {
  page?: string;
  categoria?: string;
  activo?: string;
  orden?: OrderOption;
  busqueda?: string;
};

type SearchParams = Promise<SearchParamsType>;

export default async function ColeccionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page ?? "1"));
  const categoryFilter = params?.categoria ?? "todas";
  const activeFilter = params?.activo ?? "todos";
  const order = params?.orden ?? "recientes";
  const searchQuery = params?.busqueda ?? "";

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, type")
    .order("name", { ascending: true });

  let query = supabase
    .from("products")
    .select(
      `id, title, description, price, discount_percentage, active, created_at,
      category:categories(name),
      images:product_images(url, is_cover, sort_order)`,
      { count: "exact" },
    )
    .order("sort_order", { ascending: true, referencedTable: "product_images" });

  if (activeFilter !== "todos") {
    query = query.eq("active", activeFilter === "activos");
  }

  if (categoryFilter !== "todas") {
    query = query.eq("category_id", categoryFilter);
  }

  if (searchQuery.trim()) {
    const searchPattern = `%${searchQuery}%`;
    query = query.or(`title.ilike.${searchPattern},description.ilike.${searchPattern}`);
  }

  if (order === "precio-asc") {
    query = query.order("price", { ascending: true });
  } else if (order === "precio-desc") {
    query = query.order("price", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;
  query = query.range(from, to);

  const { data: products, count } = await query;

  const likedProductIds = new Set<string>();

  if (user && products && products.length > 0) {
    const { data: likedRows } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", user.id)
      .in(
        "product_id",
        products.map((product) => product.id)
      );

    likedRows?.forEach((row) => {
      if (row?.product_id) {
        likedProductIds.add(row.product_id as string);
      }
    });
  }

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / ITEMS_PER_PAGE));

  const buildUrl = (next: Partial<SearchParamsType>) => {
    const params = new URLSearchParams();
    const finalPage = next.page ?? String(page);
    const finalCategoria = next.categoria ?? categoryFilter;
    const finalOrden = next.orden ?? order;
    const finalBusqueda = next.busqueda ?? searchQuery;

    if (finalPage && finalPage !== "1") params.set("page", finalPage);
    if (finalCategoria && finalCategoria !== "todas") params.set("categoria", finalCategoria);
    if (finalOrden && finalOrden !== "recientes") params.set("orden", finalOrden);
    if (finalBusqueda && finalBusqueda.trim()) params.set("busqueda", finalBusqueda.trim());

    const queryString = params.toString();
    return `/coleccion${queryString ? `?${queryString}` : ""}`;
  };

  const currentListRedirect = buildUrl({ page: String(page) });
  
  const activeFiltersCount = [
    categoryFilter !== "todas",
    order !== "recientes",
    searchQuery.trim() !== "",
  ].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-8 space-y-4 text-center lg:mb-12">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Coleccion</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Todas las piezas disponibles</h1>
        <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
          Descubre nuestra colección completa de prendas tejidas a mano. Filtra por categoría y encuentra tu pieza perfecta.
        </p>
      </header>

      <div className="flex gap-8">
        <CollectionFilters
          categories={categories ?? []}
          categoryFilter={categoryFilter}
          order={order}
          searchQuery={searchQuery}
          currentPage={page}
          activeCount={activeFiltersCount}
        />

        <div className="flex-1">
          {/* Barra de búsqueda y contador */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {count} {count === 1 ? "producto encontrado" : "productos encontrados"}
            </p>
          </div>

          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products?.length ? (
          products.map((product) => {
            const cover = product.images?.find((image) => image.is_cover) ?? product.images?.[0] ?? null;
            return (
              <ProductCard
                key={product.id}
                productId={product.id}
                category={product.category?.name ?? null}
                href={`/coleccion/${product.id}`}
                imageUrl={cover?.url ?? null}
                price={product.price ?? null}
                discountPercentage={product.discount_percentage ?? 0}
                title={product.title}
                isLiked={likedProductIds.has(product.id)}
                likeRedirectTo={currentListRedirect}
              />
            );
          })
        ) : (
          <div className="col-span-full flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            <p>No encontramos productos que coincidan con tu busqueda.</p>
            <Link className="text-primary underline-offset-4 hover:underline" href="/coleccion">
              Limpiar filtros
            </Link>
          </div>
        )}
          </section>

          <div className="mt-8">
            <Pagination buildUrl={buildUrl} currentPage={page} totalPages={totalPages} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Pagination({
  currentPage,
  totalPages,
  buildUrl,
}: {
  currentPage: number;
  totalPages: number;
  buildUrl: (next: Partial<SearchParamsType>) => string;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Paginacion">
      {Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        const href = buildUrl({ page: String(page) });
        const active = page === currentPage;
        return (
          <Link
            key={page}
            className={`rounded-md border px-3 py-1 text-sm font-medium ${
              active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"
            }`}
            href={href}
          >
            {page}
          </Link>
        );
      })}
    </nav>
  );
}






















