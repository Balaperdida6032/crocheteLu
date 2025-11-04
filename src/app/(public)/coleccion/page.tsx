import Link from "next/link";
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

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

type SearchParams = {
  page?: string;
  categoria?: string;
  activo?: string;
  orden?: OrderOption;
  busqueda?: string;
};

type CategoryOption = { id: string; name: string };

export default async function ColeccionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const page = Math.max(1, Number(searchParams?.page ?? "1"));
  const categoryFilter = searchParams?.categoria ?? "todas";
  const activeFilter = searchParams?.activo ?? "todos";
  const order = searchParams?.orden ?? "recientes";
  const searchQuery = searchParams?.busqueda ?? "";

  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name", { ascending: true });

  let query = supabase
    .from("products")
    .select(
      `id, title, description, price, active, created_at,
      category:categories(name),
      images:product_images(url, is_cover, sort_order)`,
      { count: "exact" },
    );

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

  if (session && products?.length) {
    const { data: likedRows } = await supabase
      .from("product_likes")
      .select("product_id")
      .eq("user_id", session.user.id)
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

  const buildUrl = (next: Partial<SearchParams>) => {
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
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:gap-12 sm:px-6 sm:py-16">
      <header className="space-y-4 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Coleccion</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Todas las piezas disponibles</h1>
        <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
          Filtra por categoria, ordena por precio o revisa las piezas mas recientes. Todos los productos estan tejidos artesanalmente en Argentina.
        </p>
      </header>

      <Filters
        buildUrl={buildUrl}
        categories={categories ?? []}
        categoryFilter={categoryFilter}
        order={order}
        searchQuery={searchQuery}
        currentParams={{
          page: String(page),
          categoria: categoryFilter,
          orden: order,
        }}
      />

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

      <Pagination buildUrl={buildUrl} currentPage={page} totalPages={totalPages} />
    </div>
  );
}

interface FiltersProps {
  categories: CategoryOption[];
  categoryFilter: string;
  order: string;
  searchQuery: string;
  buildUrl: (next: Partial<SearchParams>) => string;
  currentParams: {
    page: string;
    categoria: string;
    orden: OrderOption;
  };
}

function Filters({ categories, categoryFilter, order, searchQuery, buildUrl, currentParams }: FiltersProps) {
  const selectedCategoryLabel =
    categoryFilter === "todas"
      ? "Todas"
      : categories.find((category) => category.id === categoryFilter)?.name ?? "Categoria";

  const groupedCategories = categories.reduce<Record<string, CategoryOption[]>>((acc, category) => {
    const key = (category.name ?? "Otros").trim() || "Otros";
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(category);
    return acc;
  }, {});

  const columns: Array<{ title: string; items: Array<{ id: string; label: string }> }> = [
    {
      title: "General",
      items: [{ id: "todas", label: "Todas" }],
    },
    ...Object.entries(groupedCategories)
      .map(([title, items]) => ({
        title,
        items: items
          .map(({ id, name }) => ({ 
            id, 
            label: (name ?? title).trim().replace(/\n/g, '').replace(/\r/g, '') 
          }))
          .filter(({ label }) => label.length > 0),
      }))
      .filter(({ items }) => items.length > 0),
  ];
    const orderOptions: FilterOption[] = [
    { value: "recientes", label: "Recientes" },
    { value: "precio-asc", label: "Precio ascendente" },
    { value: "precio-desc", label: "Precio descendente" },
  ];

  const activeChips: FilterChip[] = [];
  if (categoryFilter !== "todas") {
    activeChips.push({ label: selectedCategoryLabel, href: buildUrl({ categoria: "todas", page: "1" }) });
  }
  if (order !== "recientes") {
    const label = orderOptions.find((option) => option.value === order)?.label ?? order;
    activeChips.push({ label, href: buildUrl({ orden: "recientes", page: "1" }) });
  }
  if (searchQuery.trim()) {
    activeChips.push({ label: `Búsqueda: "${searchQuery}"`, href: buildUrl({ busqueda: "", page: "1" }) });
  }

  const clearAllHref = buildUrl({ categoria: "todas", orden: "recientes", busqueda: "", page: "1" });

  return (
    <div className="rounded-xl border border-border bg-card/50 p-3 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
        <SearchInput
          defaultValue={searchQuery}
          currentParams={currentParams}
        />
        <CategoryFilterButton
          currentValue={categoryFilter}
          buildUrl={(value) => buildUrl({ categoria: value, page: "1" })}
          selectedLabel={selectedCategoryLabel}
          columns={columns}
        />
        <SegmentedControl
          label="Orden"
          options={orderOptions}
          value={order}
          buildLink={(value) => buildUrl({ orden: value as OrderOption, page: "1" })}
        />
      </div>
      <ActiveFilterChips chips={activeChips} clearHref={clearAllHref} />
    </div>
  );
}

type FilterOption = { value: string; label: string };
type FilterChip = { label: string; href: string };
function CategoryFilterButton({
  currentValue,
  selectedLabel,
  buildUrl,
  columns,
}: {
  currentValue: string;
  selectedLabel: string;
  buildUrl: (value: string) => string;
  columns: Array<{ title: string; items: Array<{ id: string; label: string }> }>;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="w-full justify-between rounded-full border-border bg-background px-3 sm:min-w-[180px] sm:w-auto"
        >
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Categoria</span>
          <span className="truncate text-sm text-foreground">{selectedLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[90vw] max-w-[520px] p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Seleccionar categoria</p>
          <Button asChild size="sm" variant="ghost" className="text-xs text-muted-foreground">
            <Link href={buildUrl("todas")}>Limpiar</Link>
          </Button>
        </div>
        <ScrollArea className="max-h-64">
          <div className="flex flex-wrap items-start gap-4 p-3">
            {columns.map((column) => (
              <div key={column.title} className="min-w-[140px] space-y-2">
                <p className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {column.title}
                </p>
                <div className="flex flex-col gap-1">
                  {column.items.map((item) => (
                    <FilterOptionItem
                      key={item.id}
                      active={currentValue === item.id}
                      href={buildUrl(item.id)}
                      label={item.label}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function FilterOptionItem({ active, label, href }: { active: boolean; label: string; href: string }) {
  return (
    <Button
      asChild
      size="sm"
      variant={active ? "default" : "ghost"}
      className={`justify-start rounded-lg ${active ? "text-primary" : "text-foreground"}`}
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}

function SegmentedControl({
  label,
  options,
  value,
  buildLink,
}: {
  label: string;
  options: FilterOption[];
  value: string;
  buildLink: (value: string) => string;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1 rounded-full border border-border bg-background p-1 overflow-x-auto">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Button
              key={option.value}
              asChild
              size="sm"
              variant={active ? "default" : "ghost"}
              className={`rounded-full px-2 text-xs sm:px-3 sm:text-sm whitespace-nowrap ${active ? "shadow-sm" : ""}`}
            >
              <Link href={buildLink(option.value)}>{option.label}</Link>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function ActiveFilterChips({ chips, clearHref }: { chips: FilterChip[]; clearHref: string }) {
  if (!chips.length) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
      <span className="uppercase tracking-wide text-muted-foreground">Filtros activos</span>
      {chips.map((chip) => (
        <Button
          key={chip.label}
          asChild
          size="sm"
          variant="outline"
          className="rounded-full border-border px-3 py-1"
        >
          <Link href={chip.href}>{chip.label} ✕</Link>
        </Button>
      ))}
      <Separator orientation="vertical" className="h-4" />
      <Button asChild size="sm" variant="ghost" className="text-xs text-muted-foreground">
        <Link href={clearHref}>Limpiar todos</Link>
      </Button>
    </div>
  );
}

function SearchInput({
  defaultValue,
  currentParams,
}: {
  defaultValue: string;
  currentParams: {
    page: string;
    categoria: string;
    orden: OrderOption;
  };
}) {
  async function handleSearch(formData: FormData) {
    "use server";
    const search = formData.get("search") as string;
    const params = new URLSearchParams();
    
    if (currentParams.page && currentParams.page !== "1") params.set("page", currentParams.page);
    if (currentParams.categoria && currentParams.categoria !== "todas") params.set("categoria", currentParams.categoria);
    if (currentParams.orden && currentParams.orden !== "recientes") params.set("orden", currentParams.orden);
    if (search && search.trim()) params.set("busqueda", search.trim());
    
    const queryString = params.toString();
    const url = `/coleccion${queryString ? `?${queryString}` : ""}`;
    redirect(url);
  }

  return (
    <form
      action={handleSearch}
      className="w-full sm:flex-1 sm:min-w-[200px]"
    >
      <input
        type="search"
        name="search"
        defaultValue={defaultValue}
        placeholder="Buscar productos..."
        className="w-full rounded-full border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      />
    </form>
  );
}

function Pagination({
  currentPage,
  totalPages,
  buildUrl,
}: {
  currentPage: number;
  totalPages: number;
  buildUrl: (next: Partial<SearchParams>) => string;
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






















