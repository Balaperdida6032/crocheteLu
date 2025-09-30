import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";

const ADMIN_ROLE = "admin";

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  const metadataRole =
    (session.user.app_metadata?.role as string | undefined) ??
    (session.user.user_metadata?.role as string | undefined) ??
    null;

  let role = metadataRole;

  if (!role) {
    const { data, error } = await supabase
      .from("users")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (!error && data?.role) {
      role = data.role as string;
    }
  }

  if (role !== ADMIN_ROLE) {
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

      <section className="grid gap-6 rounded-xl border border-border bg-card p-8 shadow-sm">
        <h2 className="text-2xl font-semibold">Resumen rapido</h2>
        <p className="text-sm text-muted-foreground">
          Reemplaza este bloque con graficos, metricas o accesos directos a las
          funcionalidades clave del negocio.
        </p>
      </section>
    </div>
  );
}
