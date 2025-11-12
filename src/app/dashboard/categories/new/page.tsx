import { CategoryForm } from "@/components/dashboard/category-form";

export default function NewCategoryPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Nueva categoría</h1>
        <p className="text-sm text-muted-foreground">
          Crea una nueva categoría para organizar tus productos
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6">
        <CategoryForm />
      </div>
    </div>
  );
}

