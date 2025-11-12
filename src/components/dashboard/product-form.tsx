"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2, Star, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { createClientSupabase } from "@/lib/supabase/client";

const bucket = process.env.NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET ?? "product-images";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  price: z
    .string()
    .min(1, "Price is required")
    .refine((value) => !Number.isNaN(Number(value)), "Price must be numeric"),
  discount_percentage: z
    .string()
    .optional()
    .refine((value) => {
      if (!value || value === "") return true;
      const num = Number(value);
      return !Number.isNaN(num) && num >= 0 && num <= 100;
    }, "Descuento debe ser entre 0 y 100"),
  active: z.boolean(),
  category_id: z.string().uuid().nullable(),
});

export type ProductFormValues = z.infer<typeof schema>;

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ExistingProductImage {
  id: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
}

interface ProductFormProps {
  mode: "create" | "edit";
  categories: CategoryOption[];
  defaultValues?: {
    id?: string;
    title?: string;
    description?: string | null;
    price?: number;
    discount_percentage?: number;
    active?: boolean;
    category_id?: string | null;
    images?: ExistingProductImage[];
  };
}

const CATEGORY_GROUPING: Record<string, string[]> = {
  Prendas: ["top", "tops", "vestido", "vestidos", "sweater", "cardigan", "pollera", "falda", "remera"],
  Accesorios: ["gorra", "gorras", "guante", "guantes", "vincha", "vinchas", "accesorio", "accesorios"],
};

const normalizeCategoryName = (value: string) => value.trim().toLowerCase();

const resolveCategoryGroup = (name: string) => {
  const normalized = normalizeCategoryName(name);
  for (const [group, keywords] of Object.entries(CATEGORY_GROUPING)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return group;
    }
  }
  return "Otros";
};

const pathFromPublicUrl = (url: string) => {
  const marker = `${bucket}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return url.slice(index + marker.length);
};

export function ProductForm({ mode, categories, defaultValues }: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<ExistingProductImage[]>(() => {
    const images = defaultValues?.images ?? [];
    return Array.isArray(images) ? images : [];
  });
  const [imageBusy, setImageBusy] = useState<string | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      description: defaultValues?.description ?? "",
      price: defaultValues?.price ? String(defaultValues.price) : "",
      discount_percentage: defaultValues?.discount_percentage ? String(defaultValues.discount_percentage) : "",
      active: defaultValues?.active ?? true,
      category_id: defaultValues?.category_id ?? null,
    },
  });

  const productId = defaultValues?.id;
  const isEdit = mode === "edit" && Boolean(productId);

  const supabaseClient = createClientSupabase();

  // Simplificar el agrupamiento de categorías para evitar bucles infinitos
  const groupedCategories = (() => {
    if (!categories || categories.length === 0) {
      return new Map<string, CategoryOption[]>();
    }
    
    const groups = new Map<string, CategoryOption[]>();
    categories.forEach((category) => {
      const group = resolveCategoryGroup(category.name);
      if (!groups.has(group)) {
        groups.set(group, []);
      }
      groups.get(group)!.push(category);
    });
    return groups;
  })();

  const handleSubmit = form.handleSubmit((values) => {
    setFormError(null);
    startTransition(async () => {
      try {
        const payload = {
          title: values.title,
          description: values.description?.length ? values.description : null,
          price: Number(values.price),
          discount_percentage: values.discount_percentage && values.discount_percentage !== "" 
            ? Number(values.discount_percentage) 
            : 0,
          active: values.active,
          category_id: values.category_id ?? null,
        };

        const endpoint = isEdit ? `/api/dashboard/products/${productId}` : "/api/dashboard/products";
        const method = isEdit ? "PATCH" : "POST";

        const response = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          setFormError(data.error ?? "Unable to save product");
          return;
        }

        const { product } = await response.json();
        const uploadsBaseOrder = existingImages.length;

        if (files.length > 0) {
          const uploadResults: ExistingProductImage[] = [];

          for (let index = 0; index < files.length; index += 1) {
            const file = files[index];

            const signResponse = await fetch(`/api/dashboard/products/${product.id}/images/sign-url`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ fileName: file.name, contentType: file.type || "application/octet-stream" }),
            });

            if (!signResponse.ok) {
              const errorData = await signResponse.json().catch(() => ({}));
              setFormError(errorData.error ?? "Failed to get upload url");
              return;
            }

            const signData = await signResponse.json();

            const { error: uploadError } = await supabaseClient.storage
              .from(bucket)
              .uploadToSignedUrl(signData.path, signData.token, file);

            if (uploadError) {
              setFormError(uploadError.message);
              return;
            }

            const hasCover = existingImages.some((img) => img.is_cover) || uploadResults.some((img) => img.is_cover);
            const isCover = !hasCover && index === 0;

            const recordResponse = await fetch(`/api/dashboard/products/${product.id}/images`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                url: signData.publicUrl,
                path: signData.path,
                isCover,
                sortOrder: uploadsBaseOrder + index,
              }),
            });

            if (!recordResponse.ok) {
              const data = await recordResponse.json().catch(() => ({}));
              setFormError(data.error ?? "Failed to register uploaded image");
              return;
            }

            const { image } = await recordResponse.json();
            uploadResults.push(image);
          }

          setExistingImages((prev) => [...prev, ...uploadResults]);
          setFiles([]);
        }

        router.replace("/dashboard/products");
        router.refresh();
      } catch (error) {
        setFormError((error as Error).message ?? "Unexpected error");
      }
    });
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length) {
      setFiles((prev) => [...prev, ...selected]);
    }
  };

  const removeSelectedFile = (name: string) => {
    setFiles((prev) => prev.filter((file) => file.name !== name));
  };

  const deleteExistingImage = async (image: ExistingProductImage) => {
    if (!isEdit || !productId) return;
    setImageBusy(image.id);
    try {
      const path = pathFromPublicUrl(image.url);
      const response = await fetch(`/api/dashboard/products/${productId}/images?imageId=${image.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setFormError(data.error ?? "Unable to delete image");
        return;
      }

      setExistingImages((prev) => {
        const filtered = prev.filter((img) => img.id !== image.id);
        return filtered;
      });
    } finally {
      setImageBusy(null);
    }
  };

  const markAsCover = async (image: ExistingProductImage) => {
    if (!isEdit || !productId) return;
    setImageBusy(image.id);
    try {
      const response = await fetch(`/api/dashboard/products/${productId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId: image.id }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setFormError(data.error ?? "Unable to set cover image");
        return;
      }

      setExistingImages((prev) => {
        const updated = prev.map((img) => ({ ...img, is_cover: img.id === image.id }));
        return updated;
      });
    } finally {
      setImageBusy(null);
    }
  };

  return (
    <div className="space-y-8 px-4 sm:space-y-10 sm:px-0">
      <Form {...form}>
        <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:gap-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titulo</FormLabel>
                  <Input placeholder="Sweater Aurora" {...field} />
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio (UYU)</FormLabel>
                    <Input inputMode="decimal" placeholder="15000" {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="discount_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descuento (%)</FormLabel>
                    <Input 
                      inputMode="decimal" 
                      placeholder="0" 
                      {...field} 
                    />
                    <p className="text-xs text-muted-foreground">
                      Opcional: 0-100. El precio con descuento se mostrará en las cards.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripcion</FormLabel>
                <Textarea rows={5} placeholder="Detalle de fibras, cuidados y talla" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="category_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === "none" ? null : value)
                    }
                    value={field.value ?? "none"}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin categoria</SelectItem>
                      {Array.from(groupedCategories.entries()).map(([groupName, items]) => (
                        <SelectGroup key={groupName}>
                          <SelectLabel>{groupName}</SelectLabel>
                          {items.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
                  <div className="space-y-1">
                    <FormLabel>Producto activo</FormLabel>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Los clientes solo pueden ver productos activos.
                    </p>
                  </div>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormItem>
              )}
            />
          </div>

          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Imagenes</h2>
              <p className="text-sm text-muted-foreground">
                Sube imagenes en formato JPG o PNG. La primera imagen marcada como cover se usara en la tienda.
              </p>
            </div>

            <label className="flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 text-center text-sm text-muted-foreground hover:border-primary">
              <Upload className="mb-2 h-6 w-6" />
              <span>Haz click o arrastra archivos</span>
              <input accept="image/*" className="hidden" multiple onChange={handleFileChange} type="file" />
            </label>

            {files.length > 0 ? (
              <ul className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {files.map((file) => (
                  <li key={file.name} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                    <div className="truncate min-w-0 flex-1">
                      <p className="font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <Button onClick={() => removeSelectedFile(file.name)} size="sm" type="button" variant="ghost" className="ml-2 flex-shrink-0">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}

            {existingImages.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground">Imagenes actuales</h3>
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {existingImages
                    .map((image) => ({ ...image }))
                    .sort((a, b) => a.sort_order - b.sort_order)
                    .map((image) => (
                      <div key={image.id} className="flex flex-col gap-3 rounded-lg border border-border p-3">
                        <div className="relative h-32 overflow-hidden rounded-md bg-muted sm:h-40">
                          <Image alt={image.url} fill className="object-cover" src={image.url} />
                        </div>
                        <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            {image.is_cover ? <Badge variant="success" className="text-xs">Cover</Badge> : null}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              disabled={imageBusy === image.id || image.is_cover}
                              onClick={() => markAsCover(image)}
                              size="sm"
                              type="button"
                              variant="outline"
                              className="text-xs px-2"
                            >
                              <Star className="mr-1 h-3 w-3" /> Cover
                            </Button>
                            <Button
                              disabled={imageBusy === image.id}
                              onClick={() => deleteExistingImage(image)}
                              size="sm"
                              type="button"
                              variant="ghost"
                            >
                              {imageBusy === image.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : null}
          </section>

          {formError ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button
              disabled={pending}
              onClick={() => router.push("/dashboard/products")}
              type="button"
              variant="ghost"
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button disabled={pending} type="submit" className="w-full sm:w-auto">
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isEdit ? "Guardar cambios" : "Crear producto"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}









