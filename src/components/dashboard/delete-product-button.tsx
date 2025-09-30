"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DeleteProductButtonProps {
  productId: string;
  productTitle: string;
}

export function DeleteProductButton({ productId, productTitle }: DeleteProductButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmation = window.confirm(`Eliminar "${productTitle}"? Esta accion no se puede deshacer.`);
    if (!confirmation) return;

    startTransition(async () => {
      const response = await fetch(`/api/dashboard/products/${productId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        alert(data.error ?? "No se pudo eliminar el producto");
        return;
      }

      router.refresh();
    });
  };

  return (
    <Button disabled={pending} onClick={handleDelete} size="sm" type="button" variant="destructive">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Eliminar
    </Button>
  );
}
