import Link from "next/link";
import { PlusCircle } from "lucide-react";

import { DeleteCategoryButton } from "@/components/dashboard/delete-category-button";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const PAGE_SIZE = 10;

type SearchParams = Promise<{ page?: string }>;

export default async function CategoriesDashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page ?? "1"));
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createServerSupabaseClient();

  const [{ count }, { data: categories, error }] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase
      .from("categories")
      .select("id, name, slug")
      .order("name", { ascending: true })
      .range(from, to),
  ]);

  if (error) {
    console.error(error);
    throw new Error("No se pudieron cargar las categorías");
  }

  // Obtener el conteo de productos por categoría
  const categoryIds = categories?.map((c) => c.id) ?? [];
  const { data: productCounts } = await supabase
    .from("products")
    .select("category_id")
    .in("category_id", categoryIds);

  const countByCategory = (productCounts ?? []).reduce((acc, item) => {
    if (item.category_id) {
      acc[item.category_id] = (acc[item.category_id] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const totalItems = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const rows = categories ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Categorías</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona las categorías de productos de Crochetelu
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/categories/new">
            <PlusCircle className="mr-2 h-4 w-4" /> Nueva categoría
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Productos</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                  No hay categorías creadas todavía.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((category) => {
                const productCount = countByCategory[category.id] || 0;
                return (
                  <TableRow key={category.id}>
                    <TableCell>
                      <span className="font-medium">{category.name}</span>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs text-muted-foreground">{category.slug}</code>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{productCount} producto{productCount !== 1 ? "s" : ""}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DeleteCategoryButton categoryId={category.id} categoryName={category.name} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination basePath="/dashboard/categories" currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}

