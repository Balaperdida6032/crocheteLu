"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { Heart } from "lucide-react";

interface ProductLikeButtonProps {
  productId: string;
  initialLiked?: boolean;
  redirectTo: string;
}

export function ProductLikeButton({ productId, initialLiked = false, redirectTo }: ProductLikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleToggle = () => {
    startTransition(async () => {
      setErrorMessage(null);
      const response = await fetch(`/api/products/${productId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ like: !liked }),
      });

      if (response.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(redirectTo)}`);
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setErrorMessage(data.error ?? "No pudimos actualizar tu me gusta");
        return;
      }

      const data = await response.json();
      setLiked(Boolean(data.liked));
      router.refresh();
    });
  };

  return (
    <button
      aria-label={liked ? "Quitar me gusta" : "Agregar me gusta"}
      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-primary shadow transition-all duration-300 hover:-translate-y-1 hover:bg-white ${
        liked ? "scale-110" : "opacity-80"
      }`}
      disabled={isPending}
      onClick={handleToggle}
      type="button"
    >
      <Heart className={`h-4 w-4 transition-colors ${liked ? "fill-primary text-primary" : "text-primary"}`} />
      {errorMessage ? (
        <span className="sr-only">{errorMessage}</span>
      ) : null}
    </button>
  );
}
