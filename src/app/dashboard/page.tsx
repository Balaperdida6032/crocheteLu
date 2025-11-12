import { AnalyticsChart } from "@/components/dashboard/analytics-chart";
import { createServerSupabaseClient } from "@/lib/supabase/server";

// El middleware ya maneja la autenticación y verificación de admin
export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">Bienvenido</p>
        <h1 className="text-4xl font-semibold tracking-tight">Panel admin</h1>
        <p className="text-sm text-muted-foreground">
          Usuario activo: {user?.email ?? "Usuario"}
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-6">Resumen rápido</h2>
        <AnalyticsChart />
      </section>
    </div>
  );
}
