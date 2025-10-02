import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isUserAdmin } from "@/lib/utils";
import { DashboardHeader } from "@/components/layout/dashboard-header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  // Verificar si el usuario es admin usando función centralizada
  const isAdmin = isUserAdmin(session.user);

  if (!isAdmin) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DashboardHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
