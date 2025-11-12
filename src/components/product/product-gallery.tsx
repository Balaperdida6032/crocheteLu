"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ProductLikeButton } from "@/components/product/product-like-button";

export interface ProductGalleryImage {
  url: string;
  sortOrder?: number | null;
  isCover?: boolean | null;
}

export interface ProductGalleryProps {
  productId: string;
  images: ProductGalleryImage[];
  initialLiked?: boolean;
  likeRedirectTo: string;
}

const THUMBNAIL_LIMIT = 6;

export function ProductGallery({
  productId,
  images,
  initialLiked = false,
  likeRedirectTo,
}: ProductGalleryProps) {
  const gallery = useMemo(() => {
    return [...images]
      .filter((image) => Boolean(image.url))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [images]);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  if (gallery.length === 0) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-muted" />
    );
  }

  const selectedImage = gallery[selectedIndex] ?? gallery[0];
  const thumbnails = gallery;
  const extraCount = Math.max(gallery.length - THUMBNAIL_LIMIT, 0);

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    setIsLightboxOpen(true);
  };

  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-6">
      <div
        className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-3xl border border-border bg-muted"
        onClick={() => openLightbox(selectedIndex)}
      >
        <Image alt="Imagen del producto" fill className="object-cover" src={selectedImage.url} />
        
        {/* Botones de navegación */}
        {gallery.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 sm:left-4 sm:h-12 sm:w-12"
              type="button"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 sm:right-4 sm:h-12 sm:w-12"
              type="button"
              aria-label="Imagen siguiente"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
        
        <ProductLikeButton
          initialLiked={initialLiked}
          productId={productId}
          redirectTo={likeRedirectTo}
        />
      </div>

      <div className="flex items-center gap-4">
        {thumbnails.map((image, index) => {
          const isSelected = index === selectedIndex;
          const isExtraSlot = index === THUMBNAIL_LIMIT - 1 && extraCount > 0;
          const extraStartIndex = THUMBNAIL_LIMIT;

          const handleClick = () => {
            if (isExtraSlot) {
              openLightbox(extraStartIndex);
              return;
            }
            setSelectedIndex(index);
          };

          return (
            <button
              key={`${image.url}-${index}`}
              className={`relative aspect-square w-20 overflow-hidden rounded-2xl border border-border bg-muted transition-transform ${
                isSelected ? "scale-105 border-primary" : "hover:-translate-y-1"
              }`}
              onClick={handleClick}
              type="button"
            >
              {isExtraSlot ? (
                <div className="flex h-full w-full items-center justify-center bg-black/70 text-sm font-semibold uppercase text-white">
                  +{extraCount}
                </div>
              ) : (
                <Image alt="Miniatura del producto" fill className="object-cover" src={image.url} />
              )}
            </button>
          );
        })}
      </div>

      {isLightboxOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="relative h-full max-h-[90vh] w-full max-w-4xl">
            <Image alt="Imagen ampliada" fill className="object-contain" src={gallery[selectedIndex]?.url ?? selectedImage.url} />
            <button
              aria-label="Cerrar"
              className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-1 text-sm text-white"
              onClick={(event) => {
                event.stopPropagation();
                setIsLightboxOpen(false);
              }}
              type="button"
            >
              Cerrar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}