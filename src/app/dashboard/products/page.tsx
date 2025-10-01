import Link from "next/link";
import { PlusCircle } from "lucide-react";

import { DeleteProductButton } from "@/components/dashboard/delete-product-button";
import { Badge } from "@/components/ui/badge";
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

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

type SearchParams = { page?: string };

export default async function ProductsDashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, Number(searchParams?.page ?? "1"));
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createServerSupabaseClient();

  const [{ count }, { data: products, error }] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase
      .from("products")
      .select(
        `id, title, price, active, created_at, category:categories(name), images:product_images(url, is_cover, sort_order)`,
      )
      .order("created_at", { ascending: false })
      .order("sort_order", { ascending: true, foreignTable: "product_images" })
      .range(from, to),
  ]);

  if (error) {
    console.error(error);
    throw new Error("Unable to fetch products");
  }

  const totalItems = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const rows = products ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona el catalogo de Crochetelu, crea nuevos articulos y administra su disponibilidad.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/products/new">
            <PlusCircle className="mr-2 h-4 w-4" /> Nuevo producto
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Creacion</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  No hay productos cargados todavia.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((product) => {
                const coverImage = product.images?.find((image) => image.is_cover) ?? null;
                const categoryName = product.category?.name ?? "Sin categoria";
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{product.title}</span>
                        {coverImage ? (
                          <span className="text-xs text-muted-foreground">Imagen principal disponible</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Sin imagen destacada</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {product.active ? (
                        <Badge variant="success">Activo</Badge>
                      ) : (
                        <Badge variant="warning">Inactivo</Badge>
                      )}
                    </TableCell>
                    <TableCell>{currencyFormatter.format(product.price)}</TableCell>
                    <TableCell>{categoryName}</TableCell>
                    <TableCell>{new Date(product.created_at).toLocaleDateString("es-AR")}</TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/products/${product.id}/edit`}>Editar</Link>
                      </Button>
                      <DeleteProductButton productId={product.id} productTitle={product.title} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination basePath="/dashboard/products" currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}

