import { redirect } from "next/navigation";

import { AnalyticsChart } from "@/components/dashboard/analytics-chart";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  // Verificar si el usuario es admin usando la misma lógica que el header
  const isAdmin = session.user.user_metadata?.role === 'admin' || 
                  session.user.user_metadata?.is_admin === true ||
                  session.user.email === 'bartaburuagustin@gmail.com' ||
                  session.user.email === 'admin@crochetelu.com';

  if (!isAdmin) {
    redirect("/");
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">Bienvenido</p>
        <h1 className="text-4xl font-semibold tracking-tight">Panel admin</h1>
        <p className="text-sm text-muted-foreground">
          Usuario activo: {session.user.email}
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-6">Resumen rápido</h2>
        <AnalyticsChart />
      </section>
    </div>
  );
}
