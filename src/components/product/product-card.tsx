import Link from "next/link";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { ProductLikeButton } from "@/components/product/product-like-button";

const priceFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});

export interface ProductCardProps {
  productId: string;
  title: string;
  href: string;
  price?: number | null;
  category?: string | null;
  imageUrl?: string | null;
  isLiked?: boolean;
  likeRedirectTo?: string;
}

export function ProductCard({
  productId,
  title,
  href,
  price,
  category,
  imageUrl,
  isLiked = false,
  likeRedirectTo = href,
}: ProductCardProps) {
  const hasImage = Boolean(imageUrl);
  const priceLabel = price !== null && price !== undefined ? priceFormatter.format(price) : "Consultar";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[28px] border border-border bg-card/60 p-4 shadow transition-shadow hover:shadow-lg">
      <div className="relative h-40 w-full overflow-hidden rounded-3xl bg-muted">
        {hasImage ? (
          <Image alt={title} fill className="object-cover transition-transform group-hover:scale-[1.02]" src={imageUrl!} />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm uppercase tracking-wide text-muted-foreground">
            Imagen del producto
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-end p-3">
          <div className="pointer-events-auto">
            <ProductLikeButton initialLiked={isLiked} productId={productId} redirectTo={likeRedirectTo} />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-1 pb-1 pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col">
            <h3 className="text-base font-semibold text-card-foreground">{title}</h3>
            {category ? (
              <Badge className="mt-1 w-fit rounded-full" variant="outline">
                {category}
              </Badge>
            ) : null}
          </div>
          <span className="text-sm font-semibold text-primary">{priceLabel}</span>
        </div>
        <Link
          className="mt-auto inline-flex cursor-pointer items-center justify-center rounded-xl border-[1.58px] border-zinc-600 bg-zinc-950 px-5 py-3 text-sm font-medium text-slate-200 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          href={href}
        >
          Ver Detalle
        </Link>
      </div>
    </article>
  );
}