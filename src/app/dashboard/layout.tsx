import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";

const ADMIN_ROLE = "admin";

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
    <div className="min-h-screen bg-background text-foreground">
      <DashboardHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
