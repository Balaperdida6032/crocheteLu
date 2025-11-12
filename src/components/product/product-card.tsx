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
  discountPercentage?: number;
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
  discountPercentage = 0,
  category,
  imageUrl,
  isLiked = false,
  likeRedirectTo = href,
}: ProductCardProps) {
  const hasImage = Boolean(imageUrl);
  const hasDiscount = discountPercentage > 0;
  
  const originalPrice = price !== null && price !== undefined ? price : null;
  const discountedPrice = originalPrice && hasDiscount 
    ? originalPrice * (1 - discountPercentage / 100) 
    : originalPrice;
  
  const priceLabel = discountedPrice !== null ? priceFormatter.format(discountedPrice) : "Consultar";
  const originalPriceLabel = originalPrice !== null ? priceFormatter.format(originalPrice) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60 p-3 shadow transition-shadow hover:shadow-lg sm:rounded-[28px] sm:p-4">
      <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-muted sm:h-64 sm:rounded-3xl">
        {hasImage ? (
          <Image alt={title} fill className="object-cover transition-transform group-hover:scale-[1.02]" src={imageUrl!} />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-wide text-muted-foreground sm:text-sm">
            Imagen del producto
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-end p-2 sm:p-3">
          <div className="pointer-events-auto">
            <ProductLikeButton initialLiked={isLiked} productId={productId} redirectTo={likeRedirectTo} />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-1 pb-1 pt-3 sm:gap-3 sm:pt-4">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex flex-col min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-card-foreground sm:text-base line-clamp-2">{title}</h3>
            {category ? (
              <Badge className="mt-1 w-fit rounded-full text-xs" variant="outline">
                {category}
              </Badge>
            ) : null}
          </div>
          <div className="flex flex-col items-end gap-1">
            {hasDiscount && originalPriceLabel ? (
              <>
                <span className="text-[10px] font-medium text-muted-foreground line-through sm:text-xs">
                  {originalPriceLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  <Badge variant="destructive" className="px-1.5 py-0.5 text-[10px] font-bold sm:text-xs">
                    -{discountPercentage}%
                  </Badge>
                  <span className="text-sm font-bold text-primary sm:text-base whitespace-nowrap">
                    {priceLabel}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-xs font-semibold text-primary sm:text-sm whitespace-nowrap">
                {priceLabel}
              </span>
            )}
          </div>
        </div>
        <Link
          className="mt-auto inline-flex cursor-pointer items-center justify-center rounded-lg border-[1.58px] border-primary bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:bg-primary/90 sm:rounded-xl sm:px-5 sm:py-3 sm:text-sm"
          href={href}
        >
          Ver Detalle
        </Link>
      </div>
    </article>
  );
}