"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  type: z.enum(["accesorio", "prenda"], {
    required_error: "Debes seleccionar un tipo",
  }),
  slug: z.string().optional(), // El slug se genera automáticamente
});

export type CategoryFormValues = z.infer<typeof schema>;

export function CategoryForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      type: "prenda",
    },
  });

  const onSubmit = async (values: CategoryFormValues) => {
    setFormError(null);

    // Generar slug automáticamente del nombre
    const slug = values.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const payload = { name: values.name, type: values.type, slug };

    console.log("Enviando datos:", payload);

    startTransition(async () => {
      try {
        console.log("Creando categoría...");
        const response = await fetch("/api/dashboard/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        console.log("Response status:", response.status);

        if (!response.ok) {
          const data = await response.json().catch(() => ({ error: "Error desconocido" }));
          console.error("Error del servidor:", data);
          throw new Error(data.error || "Error al crear la categoría");
        }

        const result = await response.json();
        console.log("Categoría creada:", result);

        router.push("/dashboard/categories");
        router.refresh();
      } catch (error) {
        console.error("Error en onSubmit:", error);
        setFormError(error instanceof Error ? error.message : "Ocurrió un error");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {formError && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            {formError}
          </div>
        )}

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre *</FormLabel>
              <Input 
                {...field} 
                placeholder="ej: Vestidos" 
              />
              <p className="text-xs text-muted-foreground">
                El slug se generará automáticamente del nombre
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona el tipo" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="prenda">Prenda</SelectItem>
                  <SelectItem value="accesorio">Accesorio</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Indica si la categoría es una prenda o un accesorio
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={pending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Crear categoría"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

