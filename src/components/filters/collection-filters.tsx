"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type CategoryOption = { id: string; name: string; type?: string | null };
type OrderOption = "recientes" | "precio-asc" | "precio-desc";

interface SearchParamsType {
  page?: string;
  categoria?: string;
  activo?: string;
  orden?: OrderOption;
  busqueda?: string;
}

interface CollectionFiltersProps {
  categories: CategoryOption[];
  categoryFilter: string;
  order: OrderOption;
  searchQuery: string;
  currentPage: number;
  activeCount: number;
}

export function CollectionFilters({
  categories,
  categoryFilter,
  order,
  searchQuery,
  currentPage,
  activeCount,
}: CollectionFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Build URL function - ahora en el cliente
  const buildUrl = (next: Partial<SearchParamsType>) => {
    const params = new URLSearchParams();
    const finalPage = next.page ?? String(currentPage);
    const finalCategoria = next.categoria ?? categoryFilter;
    const finalOrden = next.orden ?? order;
    const finalBusqueda = next.busqueda ?? searchQuery;

    if (finalPage && finalPage !== "1") params.set("page", finalPage);
    if (finalCategoria && finalCategoria !== "todas") params.set("categoria", finalCategoria);
    if (finalOrden && finalOrden !== "recientes") params.set("orden", finalOrden as OrderOption);
    if (finalBusqueda && finalBusqueda.trim()) params.set("busqueda", finalBusqueda.trim());

    const queryString = params.toString();
    return `/coleccion${queryString ? `?${queryString}` : ""}`;
  };

  const groupedCategories = categories.reduce<Record<string, CategoryOption[]>>((acc, category) => {
    const type = category.type || "prenda";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(category);
    return acc;
  }, {});

  const orderOptions = [
    { value: "recientes", label: "Más recientes" },
    { value: "precio-asc", label: "Menor precio" },
    { value: "precio-desc", label: "Mayor precio" },
  ];

  const hasActiveFilters = categoryFilter !== "todas" || order !== "recientes" || searchQuery.trim() !== "";

  const FilterContent = () => (
    <div className="flex flex-col gap-6">
      {/* Filtros activos y limpiar */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between border-b border-border pb-4">
          <span className="text-sm font-medium">Filtros activos: {activeCount}</span>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 text-xs hover:text-destructive"
          >
            <Link href={buildUrl({ categoria: "todas", orden: "recientes", busqueda: "", page: "1" })}>
              Limpiar todo
            </Link>
          </Button>
        </div>
      )}

      {/* Categorías */}
      <FilterSection title="Categorías">
        <div className="space-y-2">
          <FilterOption
            label="Todas las categorías"
            href={buildUrl({ categoria: "todas", page: "1" })}
            isActive={categoryFilter === "todas"}
          />
          
          {Object.entries(groupedCategories).map(([type, items]) => (
            <div key={type} className="space-y-2 pt-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-3">
                {type === "prenda" ? "Prendas" : "Accesorios"}
              </h4>
              {items.map((category) => (
                <FilterOption
                  key={category.id}
                  label={category.name}
                  href={buildUrl({ categoria: category.id, page: "1" })}
                  isActive={categoryFilter === category.id}
                />
              ))}
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Orden */}
      <FilterSection title="Ordenar por">
        <div className="space-y-2">
          {orderOptions.map((option) => (
            <FilterOption
              key={option.value}
              label={option.label}
              href={buildUrl({ orden: option.value as OrderOption, page: "1" })}
              isActive={order === option.value}
            />
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      {/* Filtros en desktop - sidebar fijo */}
      <aside className="hidden lg:block lg:sticky lg:top-4 lg:w-64 lg:self-start">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold">Filtros</h2>
          <FilterContent />
        </div>
      </aside>

      {/* Botón de filtros en mobile */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="outline" 
            className="lg:hidden fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg"
          >
            <div className="relative">
              <SlidersHorizontal className="h-5 w-5" />
              {hasActiveFilters && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {activeCount}
                </span>
              )}
            </div>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filtros</SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            <FilterContent />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function FilterSection({ title, children, defaultOpen = true }: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border pb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-2 text-left"
      >
        <h3 className="font-semibold text-sm">{title}</h3>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {isOpen && <div className="pt-4">{children}</div>}
    </div>
  );
}

interface FilterOptionProps {
  label: string;
  href: string;
  isActive: boolean;
}

function FilterOption({ label, href, isActive }: FilterOptionProps) {
  return (
    <Link
      href={href}
      className={cn(
        "block rounded-lg px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-primary/10 font-semibold text-primary"
          : "text-foreground hover:bg-muted"
      )}
    >
      {label}
    </Link>
  );
}

